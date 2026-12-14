import type { PDFDocumentProxy } from 'pdfjs-dist'

type Pdfjs = typeof import('pdfjs-dist')

let modulePromise: Promise<Pdfjs> | null = null

async function getPdfjs(): Promise<Pdfjs> {
  if (!modulePromise) {
    modulePromise = (async () => {
      const pdfjs = await import('pdfjs-dist')
      const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default
      return pdfjs
    })()
  }
  return modulePromise
}

/**
 * The file is locked and the password is missing or wrong.
 * `incorrect` is true when a password was sent but the document rejected it.
 */
export class PdfPasswordError extends Error {
  readonly incorrect: boolean

  constructor(incorrect = false) {
    super(
      incorrect
        ? 'Incorrect password. Please try again.'
        : 'This PDF is password-protected. Enter the document password to unlock and continue.',
    )
    this.name = 'PdfPasswordError'
    this.incorrect = incorrect
  }
}

export function isPasswordError(error: unknown): error is PdfPasswordError {
  return error instanceof PdfPasswordError || (error as { name?: string })?.name === 'PdfPasswordError'
}

/** password: 1 = needed, 2 = wrong (the same values pdf.js uses). */
function normalizeError(error: unknown): Error {
  const name = (error as { name?: string })?.name
  if (name === 'PasswordException') {
    return new PdfPasswordError((error as { code?: number })?.code === 2)
  }
  if (name === 'InvalidPDFException') {
    return new Error('This file is not a valid PDF, or it is damaged beyond reading.')
  }
  if (error instanceof Error) return error
  return new Error('The PDF could not be opened.')
}

async function openDocument(file: Blob, password?: string): Promise<PDFDocumentProxy> {
  const pdfjs = await getPdfjs()
  const data = new Uint8Array(await file.arrayBuffer())
  try {
    return await pdfjs.getDocument({ data, password, isEvalSupported: false }).promise
  } catch (error) {
    throw normalizeError(error)
  }
}

/** Open a PDF with pdf.js, run a task, then always release the document. */
export async function withPdf<T>(
  file: Blob,
  password: string | undefined,
  task: (doc: PDFDocumentProxy) => Promise<T>,
): Promise<T> {
  const doc = await openDocument(file, password)
  try {
    return await task(doc)
  } finally {
    await doc.destroy()
  }
}

/** Page count through pdf.js, which also reports a locked file. */
export async function pdfPageCount(file: Blob, password?: string): Promise<number> {
  return withPdf(file, password, async (doc) => doc.numPages)
}

type TextContentLike = { items: ReadonlyArray<unknown> }

function pageLines(content: TextContentLike): string[] {
  const lines: string[] = []
  let line = ''
  for (const item of content.items as Array<{ str?: string; hasEOL?: boolean }>) {
    if (typeof item.str !== 'string') continue
    line += item.str
    if (item.hasEOL) {
      lines.push(line)
      line = ''
    }
  }
  if (line.trim()) lines.push(line)
  return lines
}


/** Read the text of every page, page by page. */
export async function extractText(
  file: Blob,
  onProgress?: (done: number, total: number) => void,
  password?: string,
): Promise<{ pages: string[]; total: number }> {
  return withPdf(file, password, async (doc) => {
    const pages: string[] = []
    for (let index = 1; index <= doc.numPages; index += 1) {
      const page = await doc.getPage(index)
      const content = await page.getTextContent()
      pages.push(pageLines(content).join('\n').trim())
      onProgress?.(index, doc.numPages)
    }
    return { pages, total: doc.numPages }
  })
}

export type RenderedPage = {
  blob: Blob
  /** Pixel size of the picture. */
  width: number
  height: number
  /** Page size in PDF points, used to rebuild a same-size page. */
  pageWidth: number
  pageHeight: number
}

type RenderOptions = {
  scale?: number
  format?: 'png' | 'jpeg'
  quality?: number
}

/**
 * pdf.js draws a page in animation frames, and a hidden tab stops them, so a
 * long job would freeze when the user switches tabs. While the tab is hidden,
 * timers stand in for the frames so the job keeps moving.
 */
let frameUsers = 0
let originalFrame: typeof window.requestAnimationFrame | null = null

function beginTimerFrames(): boolean {
  if (typeof window === 'undefined' || !document.hidden) return false
  if (frameUsers === 0) {
    originalFrame = window.requestAnimationFrame
    window.requestAnimationFrame = ((callback: FrameRequestCallback) =>
      window.setTimeout(() => callback(performance.now()), 16)) as typeof window.requestAnimationFrame
  }
  frameUsers += 1
  return true
}

function endTimerFrames() {
  if (!frameUsers) return
  frameUsers -= 1
  if (!frameUsers && originalFrame) {
    window.requestAnimationFrame = originalFrame
    originalFrame = null
  }
}

/** Draw one page of an open PDF into a picture. */
export async function renderPage(
  doc: PDFDocumentProxy,
  pageNumber: number,
  { scale = 2, format = 'png', quality = 0.82 }: RenderOptions = {},
): Promise<RenderedPage> {
  const page = await doc.getPage(pageNumber)
  const viewport = page.getViewport({ scale })
  const base = page.getViewport({ scale: 1 })
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(viewport.width))
  canvas.height = Math.max(1, Math.ceil(viewport.height))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Your browser could not draw this page.')

  // PDF pages have no background, so paint white first for JPEG output.
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  const usedTimerFrames = beginTimerFrames()
  try {
    await page.render({ canvasContext: context, viewport }).promise
  } finally {
    if (usedTimerFrames) endTimerFrames()
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (value) => (value ? resolve(value) : reject(new Error('The page could not be saved.'))),
      format === 'png' ? 'image/png' : 'image/jpeg',
      quality,
    )
  })

  return {
    blob,
    width: canvas.width,
    height: canvas.height,
    pageWidth: base.width,
    pageHeight: base.height,
  }
}

/** Draw one page of a file into a PNG data URL. Used by the redaction tool. */
export async function renderPagePng(
  file: Blob,
  pageNumber: number,
  scale = 2,
  password?: string,
): Promise<{ dataUrl: string; width: number; height: number }> {
  return withPdf(file, password, async (doc) => {
    const rendered = await renderPage(doc, pageNumber, { scale, format: 'png' })
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('The page could not be read.'))
      reader.readAsDataURL(rendered.blob)
    })
    return { dataUrl, width: rendered.width, height: rendered.height }
  })
}

/**
 * Rebuild a PDF from pictures of its pages. Used to remove a password and to
 * make compressed copies. Text is no longer selectable after this.
 */
export async function rasterizeToPdf(
  file: Blob,
  password?: string,
  options: RenderOptions & { onProgress?: (done: number, total: number) => void } = {},
): Promise<Blob> {
  const { onProgress, ...renderOptions } = options
  const { PDFDocument } = await import('pdf-lib')

  return withPdf(file, password, async (doc) => {
    const output = await PDFDocument.create()
    for (let index = 1; index <= doc.numPages; index += 1) {
      const rendered = await renderPage(doc, index, renderOptions)
      const image =
        renderOptions.format === 'jpeg'
          ? await output.embedJpg(await rendered.blob.arrayBuffer())
          : await output.embedPng(await rendered.blob.arrayBuffer())
      const page = output.addPage([rendered.pageWidth, rendered.pageHeight])
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: rendered.pageWidth,
        height: rendered.pageHeight,
      })
      onProgress?.(index, doc.numPages)
    }
    const bytes = await output.save()
    return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' })
  })
}
