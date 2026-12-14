import { useState } from 'react'
import { PDFDocument, rgb } from 'pdf-lib'
import { Loader2, RectangleHorizontal } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import { openPdf, parsePages, savePdf } from '../lib/pdf'
import { renderPagePng } from '../lib/pdfText'
import { baseName, cn } from '../lib/utils'

type Result = { blob: Blob; filename: string; before: number; note: string }

export default function RedactPdf() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [top, setTop] = useState(30)
  const [height, setHeight] = useState(8)
  const [scope, setScope] = useState<'all' | 'range'>('range')
  const [range, setRange] = useState('1')
  const [progress, setProgress] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()

  const redact = () =>
    job.run(async () => {
      if (!entry) return
      const source = await openPdf(entry.file)
      const total = source.getPageCount()
      const indexes =
        scope === 'all'
          ? source.getPageIndices()
          : (() => {
              const parsed = parsePages(range, total)
              if ('error' in parsed) throw new Error(parsed.error)
              return parsed.pages.map((page) => page - 1)
            })()
      const targets = new Set(indexes)
      const output = await PDFDocument.create()

      for (let index = 0; index < total; index += 1) {
        if (!targets.has(index)) {
          const [copied] = await output.copyPages(source, [index])
          output.addPage(copied)
          continue
        }
        setProgress(`Drawing page ${index + 1} of ${total}…`)
        const png = await renderPagePng(entry.file, index + 1, 2, entry.password)
        const image = await output.embedPng(png.dataUrl)
        const width = png.width / 2
        const pageHeight = png.height / 2
        const page = output.addPage([width, pageHeight])
        page.drawImage(image, { x: 0, y: 0, width, height: pageHeight })
        const bandHeight = (pageHeight * Math.min(height, 80)) / 100
        const y = pageHeight - (pageHeight * Math.min(top, 95)) / 100 - bandHeight
        page.drawRectangle({ x: 0, y, width, height: bandHeight, color: rgb(0, 0, 0) })
      }

      setProgress(null)
      const blob = await savePdf(output)
      setResult({
        blob,
        filename: `${baseName(entry.file.name)}-redacted.pdf`,
        before: entry.file.size,
        note: `${indexes.length} page${indexes.length === 1 ? '' : 's'} redacted`,
      })
    })

  return (
    <div className="space-y-4">
      <FilePicker
        value={entry}
        onChange={(value) => {
          setEntry(value)
          setResult(null)
        }}
        busy={job.busy}
        title="Drop a PDF to redact"
        hint="A solid black band, and the hidden text is removed for real."
      />

      {job.error && <Notice>{job.error}</Notice>}

      {entry && (
        <div className="glass space-y-5 rounded-3xl p-5">
          <label className="block text-xs text-slate-400">
            Band starts {top}% from the top
            <input
              type="range"
              min={0}
              max={90}
              value={top}
              onChange={(event) => setTop(Number(event.target.value))}
              className="mt-2"
            />
          </label>

          <label className="block text-xs text-slate-400">
            Band height ({height}% of the page)
            <input
              type="range"
              min={3}
              max={50}
              value={height}
              onChange={(event) => setHeight(Number(event.target.value))}
              className="mt-2"
            />
          </label>

          <div>
            <span className="label">Pages</span>
            <div className="flex flex-wrap gap-2">
              {(['all', 'range'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setScope(option)}
                  className={cn('chip', scope === option && 'chip-active')}
                >
                  {option === 'all' ? 'All pages' : 'Only some pages'}
                </button>
              ))}
            </div>
            {scope === 'range' && (
              <input
                value={range}
                onChange={(event) => setRange(event.target.value)}
                placeholder="1-3, 5"
                className="field mt-3 font-mono"
                spellCheck={false}
              />
            )}
          </div>

          <p className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2 text-[11px] leading-relaxed text-amber-100/90">
            Redacted pages become a picture, so the text under the band is gone for good. This keeps
            the copy safe to share, but you can no longer select text on those pages.
          </p>

          {progress && <p className="text-[11px] text-cyan-200">{progress}</p>}

          <button
            type="button"
            onClick={() => void redact()}
            disabled={job.busy}
            className="btn-primary w-full !py-3"
          >
            {job.busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RectangleHorizontal className="h-4 w-4" />
            )}
            {job.busy ? 'Redacting…' : 'Redact PDF'}
          </button>
        </div>
      )}

      {result && (
        <ResultCard blob={result.blob} filename={result.filename} before={result.before} note={result.note} />
      )}
    </div>
  )
}
