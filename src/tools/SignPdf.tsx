import { useState } from 'react'
import { Loader2, PenTool } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Placement from '../components/pdf/Placement'
import SignPad from '../components/pdf/SignPad'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import { anchorBox, openPdf, parsePages, savePdf, type Anchor } from '../lib/pdf'
import { baseName, cn } from '../lib/utils'

type Result = { blob: Blob; filename: string; before: number; note: string }

export default function SignPdf() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [signature, setSignature] = useState<string | null>(null)
  const [anchor, setAnchor] = useState<Anchor>('bottom-right')
  const [margin, setMargin] = useState(36)
  const [widthPercent, setWidthPercent] = useState(25)
  const [scope, setScope] = useState<'last' | 'all' | 'range'>('last')
  const [range, setRange] = useState('1')
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()

  const sign = () =>
    job.run(async () => {
      if (!entry) return
      if (!signature) throw new Error('Draw your signature first.')
      const doc = await openPdf(entry.file)
      const image = await doc.embedPng(signature)
      const total = doc.getPageCount()
      const indexes =
        scope === 'last'
          ? [total - 1]
          : scope === 'all'
            ? doc.getPageIndices()
            : (() => {
                const parsed = parsePages(range, total)
                if ('error' in parsed) throw new Error(parsed.error)
                return parsed.pages.map((page) => page - 1)
              })()

      for (const index of indexes) {
        const page = doc.getPage(index)
        const { width, height } = page.getSize()
        const drawWidth = (width * widthPercent) / 100
        const drawHeight = (image.height / image.width) * drawWidth
        const box = anchorBox(width, height, drawWidth, drawHeight, anchor, margin)
        page.drawImage(image, { x: box.x, y: box.y, width: drawWidth, height: drawHeight })
      }

      const blob = await savePdf(doc)
      setResult({
        blob,
        filename: `${baseName(entry.file.name)}-signed.pdf`,
        before: entry.file.size,
        note: `${indexes.length} page${indexes.length === 1 ? '' : 's'} signed`,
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
        title="Drop the PDF you want to sign"
        hint="Then draw your signature below."
      />

      {job.error && <Notice>{job.error}</Notice>}

      {entry && (
        <div className="glass space-y-5 rounded-3xl p-5">
          <SignPad onChange={setSignature} />

          <label className="block text-xs text-slate-400">
            Signature width ({widthPercent}% of the page)
            <input
              type="range"
              min={8}
              max={60}
              value={widthPercent}
              onChange={(event) => setWidthPercent(Number(event.target.value))}
              className="mt-2"
            />
          </label>

          <div>
            <span className="label">Where to sign</span>
            <Placement anchor={anchor} onAnchor={setAnchor} margin={margin} onMargin={setMargin} />
          </div>

          <div>
            <span className="label">Pages</span>
            <div className="flex flex-wrap gap-2">
              {(['last', 'all', 'range'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setScope(option)}
                  className={cn('chip', scope === option && 'chip-active')}
                >
                  {option === 'last' ? 'Last page' : option === 'all' ? 'Every page' : 'These pages'}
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
            onClick={() => void sign()}
            disabled={job.busy || !signature}
            className="btn-primary w-full !py-3"
          >
            {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <PenTool className="h-4 w-4" />}
            {job.busy ? 'Signing…' : 'Sign PDF'}
          </button>
        </div>
      )}

      {result && (
        <ResultCard blob={result.blob} filename={result.filename} before={result.before} note={result.note} />
      )}
    </div>
  )
}
