import { StandardFonts, degrees, rgb, type PDFDocument, type PDFFont } from 'pdf-lib'
import { PdfPasswordError } from './pdfText'

/** A PDF the user picked, with its page count read up front. */
export type PdfEntry = {
  file: File
  pages: number
}

/**
 * Open a PDF for editing. A locked file throws PdfPasswordError instead of
 * loading with `ignoreEncryption`, which would give blank pages. Tools get
 * already-unlocked bytes from FilePicker, so this only guards a mistake.
 */
export async function openPdf(file: File | Blob): Promise<PDFDocument> {
  const { PDFDocument } = await import('pdf-lib')
  const bytes = await file.arrayBuffer()
  let doc: PDFDocument
  try {
    doc = await PDFDocument.load(bytes)
  } catch (error) {
    if (/encrypt/i.test(String((error as Error)?.message ?? ''))) throw new PdfPasswordError()
    throw error
  }
  if (doc.isEncrypted) throw new PdfPasswordError()
  return doc
}

export async function readPages(file: File | Blob): Promise<number> {
  const doc = await openPdf(file)
  return doc.getPageCount()
}

export function toPdfBlob(bytes: Uint8Array): Blob {
  return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' })
}

export async function savePdf(doc: PDFDocument): Promise<Blob> {
  return toPdfBlob(await doc.save())
}

/**
 * Helvetica can only write WinAnsi characters. Replace the rest so a stray
 * emoji or a non-Latin word cannot make a whole export fail.
 */
export function pdfSafeText(text: string): string {
  return text.replace(/[^\t\n\r\x20-\x7E\xA0-\xFF]/g, '?')
}

export function friendlyPdfError(error: unknown, fallback = 'This PDF could not be opened.'): string {
  if (error instanceof Error && error.message) return error.message
  return fallback
}

export function hexColor(hex: string) {
  const clean = hex.replace('#', '')
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((char) => char + char)
          .join('')
      : clean
  const value = Number.parseInt(full, 16)
  const safe = Number.isFinite(value) ? value : 0xffffff
  return rgb(((safe >> 16) & 255) / 255, ((safe >> 8) & 255) / 255, (safe & 255) / 255)
}

export const paperSizes = {
  a4: { label: 'A4', width: 595.28, height: 841.89 },
  letter: { label: 'US Letter', width: 612, height: 792 },
  legal: { label: 'US Legal', width: 612, height: 1008 },
  a3: { label: 'A3', width: 841.89, height: 1190.55 },
  a5: { label: 'A5', width: 419.53, height: 595.28 },
} as const

export type PaperKey = keyof typeof paperSizes

export const MM = 2.834_646

export function mmToPt(mm: number): number {
  return mm * MM
}

/**
 * Parse a page list such as "1-3, 5, 9" or "all", "odd", "even", "last".
 * Returns page numbers in the order they were typed, duplicates removed.
 */
export function parsePages(input: string, total: number): { pages: number[] } | { error: string } {
  const text = input.trim().toLowerCase()
  if (!text) return { error: 'Enter at least one page.' }

  const pages: number[] = []
  const push = (page: number) => {
    if (page >= 1 && page <= total && !pages.includes(page)) pages.push(page)
  }
  const all = Array.from({ length: total }, (_, index) => index + 1)

  for (const rawToken of text.split(/[,;]/)) {
    const token = rawToken.trim()
    if (!token) continue
    if (token === 'all') {
      all.forEach(push)
      continue
    }
    if (token === 'odd') {
      all.filter((page) => page % 2 === 1).forEach(push)
      continue
    }
    if (token === 'even') {
      all.filter((page) => page % 2 === 0).forEach(push)
      continue
    }
    if (token === 'last') {
      push(total)
      continue
    }
    const match = /^(\d+)\s*(?:-\s*(\d+))?$/.exec(token)
    if (!match) return { error: `“${token}” is not a valid page or range.` }
    let start = Number(match[1])
    let end = match[2] ? Number(match[2]) : start
    if (start > end) [start, end] = [end, start]
    if (start < 1 || end > total) return { error: `Pages must be between 1 and ${total}.` }
    for (let page = start; page <= end; page += 1) push(page)
  }

  if (!pages.length) return { error: 'Enter at least one page.' }
  return { pages }
}

export type Anchor =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

/** Box position for a given anchor, in PDF points from the bottom-left. */
export function anchorBox(
  pageWidth: number,
  pageHeight: number,
  boxWidth: number,
  boxHeight: number,
  anchor: Anchor,
  margin: number,
): { x: number; y: number } {
  const [vertical, horizontal = 'center'] = anchor.split('-') as [string, string]
  const x =
    horizontal === 'left'
      ? margin
      : horizontal === 'right'
        ? pageWidth - boxWidth - margin
        : (pageWidth - boxWidth) / 2
  const y =
    vertical === 'top'
      ? pageHeight - boxHeight - margin
      : vertical === 'bottom'
        ? margin
        : (pageHeight - boxHeight) / 2
  return { x, y }
}

export async function standardFont(doc: PDFDocument, bold = false): Promise<PDFFont> {
  return doc.embedFont(bold ? StandardFonts.HelveticaBold : StandardFonts.Helvetica)
}

/** Break text into lines that fit a width. Keeps typed line breaks. */
export function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = []
  for (const paragraph of text.replace(/\r/g, '').split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean)
    if (!words.length) {
      lines.push('')
      continue
    }
    let line = words[0]
    for (const word of words.slice(1)) {
      const next = `${line} ${word}`
      if (font.widthOfTextAtSize(next, size) <= maxWidth) {
        line = next
      } else {
        lines.push(line)
        line = word
      }
    }
    lines.push(line)
  }
  return lines
}

export async function embedImage(doc: PDFDocument, file: File | Blob) {
  const bytes = new Uint8Array(await file.arrayBuffer())
  const name = 'name' in file ? String((file as File).name) : ''
  const isPng = file.type === 'image/png' || /\.png$/i.test(name)
  try {
    return isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes)
  } catch {
    return isPng ? await doc.embedJpg(bytes) : await doc.embedPng(bytes)
  }
}

/** Absolute rotation of a page, in degrees. */
export function pageAngle(page: { getRotation: () => { angle: number } }): number {
  return ((page.getRotation().angle % 360) + 360) % 360
}

export function rotationDegrees(angle: number) {
  return degrees(((angle % 360) + 360) % 360)
}

export function degreesToRad(angle: number): number {
  return (angle * Math.PI) / 180
}
