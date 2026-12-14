import { useState } from 'react'
import { Hash, Loader2 } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Placement from '../components/pdf/Placement'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import { anchorBox, hexColor, openPdf, savePdf, standardFont, type Anchor } from '../lib/pdf'
import { baseName, cn } from '../lib/utils'

type Result = { blob: Blob; filename: string; before: number; note: string }

const formats = [
  { id: 'n', label: '1' },
  { id: 'page-n', label: 'Page 1' },
  { id: 'n-of', label: '1 of 9' },
  { id: 'page-n-of', label: 'Page 1 of 9' },
] as const

type FormatId = (typeof formats)[number]['id']

export default function PageNumbers() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [anchor, setAnchor] = useState<Anchor>('bottom-center')
  const [margin, setMargin] = useState(28)
  const [startAt, setStartAt] = useState(1)
  const [format, setFormat] = useState<FormatId>('n')
  const [size, setSize] = useState(11)
  const [color, setColor] = useState('#94a3b8')
  const [skipFirst, setSkipFirst] = useState(true)
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()

  const add = () =>
    job.run(async () => {
      if (!entry) return
      const doc = await openPdf(entry.file)
      const font = await standardFont(doc)
      const total = doc.getPageCount()
      let placed = 0

      doc.getPageIndices().forEach((index) => {
        if (skipFirst && index === 0) return
        const page = doc.getPage(index)
        const { width, height } = page.getSize()
        const number = startAt + index - (skipFirst ? 1 : 0)
        const text =
          format === 'n'
            ? `${number}`
            : format === 'page-n'
              ? `Page ${number}`
              : format === 'n-of'
                ? `${number} of ${total}`
                : `Page ${number} of ${total}`
        const textWidth = font.widthOfTextAtSize(text, size)
        const boxHeight = size
        const { x, y } = anchorBox(width, height, textWidth, boxHeight, anchor, margin)
        page.drawText(text, { x, y, size, font, color: hexColor(color) })
        placed += 1
      })

      const blob = await savePdf(doc)
      setResult({
        blob,
        filename: `${baseName(entry.file.name)}-numbered.pdf`,
        before: entry.file.size,
        note: `${placed} page${placed === 1 ? '' : 's'} numbered`,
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
        title="Drop a PDF to number"
        hint="Numbers are added at the position you choose."
      />

      {job.error && <Notice>{job.error}</Notice>}

      {entry && (
        <div className="glass space-y-5 rounded-3xl p-5">
          <div>
            <span className="label">Position</span>
            <Placement anchor={anchor} onAnchor={setAnchor} margin={margin} onMargin={setMargin} />
          </div>

          <div>
            <span className="label">Format</span>
            <div className="flex flex-wrap gap-2">
              {formats.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFormat(item.id)}
                  className={cn('chip', format === item.id && 'chip-active')}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-xs text-slate-400">
              Start at
              <input
                type="number"
                min={0}
                value={startAt}
                onChange={(event) => setStartAt(Math.max(0, Number(event.target.value) || 0))}
                className="field mt-1 !py-2"
              />
            </label>
            <label className="text-xs text-slate-400">
              Text size
              <input
                type="number"
                min={6}
                max={40}
                value={size}
                onChange={(event) => setSize(Math.min(40, Math.max(6, Number(event.target.value) || 11)))}
                className="field mt-1 !py-2"
              />
            </label>
            <label className="text-xs text-slate-400">
              Colour
              <input
                type="color"
                value={color}
                onChange={(event) => setColor(event.target.value)}
                className="mt-1 h-[38px] w-full cursor-pointer rounded-2xl border border-white/10 bg-black/30 px-2"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => setSkipFirst(!skipFirst)}
            className={cn('chip', skipFirst && 'chip-active')}
          >
            {skipFirst ? 'Skip the first page' : 'Number every page'}
          </button>

          <button
            type="button"
            onClick={() => void add()}
            disabled={job.busy}
            className="btn-primary w-full !py-3"
          >
            {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hash className="h-4 w-4" />}
            {job.busy ? 'Numbering…' : 'Add page numbers'}
          </button>
        </div>
      )}

      {result && (
        <ResultCard blob={result.blob} filename={result.filename} before={result.before} note={result.note} />
      )}
    </div>
  )
}
