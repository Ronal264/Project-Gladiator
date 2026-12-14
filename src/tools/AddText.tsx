import { useState } from 'react'
import { Loader2, Type } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Placement from '../components/pdf/Placement'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import {
  anchorBox,
  hexColor,
  openPdf,
  parsePages,
  pdfSafeText,
  savePdf,
  standardFont,
  type Anchor,
} from '../lib/pdf'
import { baseName, cn } from '../lib/utils'

type Result = { blob: Blob; filename: string; before: number; note: string }

export default function AddText() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [text, setText] = useState('')
  const [size, setSize] = useState(14)
  const [color, setColor] = useState('#0f172a')
  const [bold, setBold] = useState(false)
  const [anchor, setAnchor] = useState<Anchor>('top-left')
  const [margin, setMargin] = useState(36)
  const [scope, setScope] = useState<'all' | 'range'>('all')
  const [range, setRange] = useState('1')
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()

  const apply = () =>
    job.run(async () => {
      if (!entry) return
      if (!text.trim()) throw new Error('Type the text you want to add.')
      const doc = await openPdf(entry.file)
      const font = await standardFont(doc, bold)
      const indexes =
        scope === 'all'
          ? doc.getPageIndices()
          : (() => {
              const parsed = parsePages(range, entry.pages)
              if ('error' in parsed) throw new Error(parsed.error)
              return parsed.pages.map((page) => page - 1)
            })()

      for (const index of indexes) {
        const page = doc.getPage(index)
        const { width, height } = page.getSize()
        const lines = pdfSafeText(text).split('\n')
        const lineHeight = size * 1.3
        const blockHeight = lines.length * lineHeight
        const widest = Math.max(...lines.map((line) => font.widthOfTextAtSize(line || ' ', size)))
        const box = anchorBox(width, height, widest, blockHeight, anchor, margin)
        lines.forEach((line, lineIndex) => {
          page.drawText(line, {
            x: box.x,
            y: box.y + blockHeight - (lineIndex + 1) * lineHeight + lineHeight * 0.2,
            size,
            font,
            color: hexColor(color),
          })
        })
      }

      const blob = await savePdf(doc)
      setResult({
        blob,
        filename: `${baseName(entry.file.name)}-text.pdf`,
        before: entry.file.size,
        note: `${indexes.length} page${indexes.length === 1 ? '' : 's'} edited`,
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
        title="Drop a PDF to write on"
        hint="Add a note, a label or a correction."
      />

      {job.error && <Notice>{job.error}</Notice>}

      {entry && (
        <div className="glass space-y-5 rounded-3xl p-5">
          <label className="block text-xs text-slate-400">
            Your text
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={3}
              placeholder="Type here…"
              className="field mt-1 resize-none"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-xs text-slate-400">
              Text size
              <input
                type="number"
                min={6}
                max={72}
                value={size}
                onChange={(event) => setSize(Math.min(72, Math.max(6, Number(event.target.value) || 14)))}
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
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setBold(!bold)}
                className={cn('chip !py-2.5', bold && 'chip-active')}
              >
                Bold
              </button>
            </div>
          </div>

          <div>
            <span className="label">Position</span>
            <Placement anchor={anchor} onAnchor={setAnchor} margin={margin} onMargin={setMargin} />
          </div>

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

          <button
            type="button"
            onClick={() => void apply()}
            disabled={job.busy || !text.trim()}
            className="btn-primary w-full !py-3"
          >
            {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Type className="h-4 w-4" />}
            {job.busy ? 'Adding text…' : 'Add text'}
          </button>
        </div>
      )}

      {result && (
        <ResultCard blob={result.blob} filename={result.filename} before={result.before} note={result.note} />
      )}
    </div>
  )
}
