/**
 * One way in for every PDF the user picks.
 *
 * A PDF can be locked with a password. pdf-lib cannot decrypt one, and
 * `ignoreEncryption: true` gives blank pages, so a locked file must be unlocked
 * with pdf.js (which reads the real content with the right password) and then
 * rebuilt as a password-free PDF. Every tool gets bytes it can read.
 */
import { isPasswordError, PdfPasswordError, pdfPageCount, rasterizeToPdf } from '../lib/pdfText'

export { isPasswordError, PdfPasswordError }

/** A PDF the user picked, ready for a tool to read. */
export type LoadedPdf = {
  /** Decrypted bytes. Same name, no password. */
  file: File
  pages: number
  /** The password that opened the file, when one was needed. */
  password?: string
  /** True when the file was rebuilt from a locked original. */
  wasLocked?: boolean
}

export type ProgressHandler = (message: string) => void

export function isPdfFile(file: File): boolean {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
}

/**
 * Read the page count with pdf.js. Throws PdfPasswordError when the file is
 * locked, so the caller can ask for the password. No password is passed for a
 * quick check.
 */
export async function loadPdfFile(file: File, password?: string): Promise<LoadedPdf> {
  try {
    const pages = await pdfPageCount(file, password)
    return { file, pages, password }
  } catch (error) {
    if (isPasswordError(error)) {
      // A password was sent, so this means it was wrong.
      throw new PdfPasswordError(Boolean(password))
    }
    throw error
  }
}

/** True when the file opens only with a password. */
export async function isPdfLocked(file: File): Promise<boolean> {
  try {
    await pdfPageCount(file)
    return false
  } catch (error) {
    if (isPasswordError(error)) return true
    throw error
  }
}

/**
 * Check the password, then rebuild the file as a password-free PDF.
 * Throws PdfPasswordError (incorrect = true) when the password is wrong, and
 * leaves the caller's file untouched so the user can try again.
 */
export async function unlockPdfFile(
  file: File,
  password: string,
  onProgress?: ProgressHandler,
): Promise<LoadedPdf> {
  onProgress?.('Checking the password…')
  let pages: number
  try {
    pages = await pdfPageCount(file, password)
  } catch (error) {
    if (isPasswordError(error)) throw new PdfPasswordError(true)
    throw error
  }

  onProgress?.(`Unlocking ${pages} page${pages === 1 ? '' : 's'}…`)
  const blob = await rasterizeToPdf(file, password, {
    scale: 2,
    format: 'png',
    onProgress: (done, total) => onProgress?.(`Unlocking page ${done} of ${total}…`),
  })

  return {
    file: new File([blob], file.name, { type: 'application/pdf' }),
    pages,
    password,
    wasLocked: true,
  }
}

/** Message for a password failure, safe to show next to the input. */
export function passwordErrorMessage(error: unknown): string {
  if (isPasswordError(error) && error.incorrect) return 'Incorrect password. Please try again.'
  if (error instanceof Error && error.message) return error.message
  return 'The file could not be unlocked.'
}

/** Message for a file that is not readable at all. */
export function pdfErrorMessage(error: unknown): string {
  if (isPasswordError(error)) {
    return 'This PDF is password-protected. Enter the document password to unlock and continue.'
  }
  if (error instanceof Error && error.message) return error.message
  return 'This PDF could not be opened. It may be damaged.'
}
