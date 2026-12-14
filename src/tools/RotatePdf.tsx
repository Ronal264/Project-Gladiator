import { useState } from 'react'
import { Loader2, RotateCw } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import { openPdf, pageAngle, parsePages, rotationDegrees, savePdf } from '../lib/pdf'
import { baseName, cn } from '../lib/utils'

type Result = { blob: Blob; filename: string; before: number; note: string }

const angles = [
  { value: 90, label: '90° right' },
  { value: 180, label: '180° upside down' },
  { value: 270, label: '90° left' },
]

export default function RotatePdf() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [angle, setAngle] = useState(90)
  const [scope, setScope] = useState<'all' | 'range'>('all')
  const [range, setRange] = useState('1')
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()

  const rotate = () =>
    job.run(async () => {
      if (!entry) return
      const source = await openPdf(entry.file)
      const pages =
        scope === 'all'
          ? source.getPageIndices()
          : (() => {
              const parsed = parsePages(range, entry.pages)
              if ('error' in parsed) throw new Error(parsed.error)
              return parsed.pages.map((page) => page - 1)
            })()

      pages.forEach((index) => {
        const page = source.getPage(index)
        page.setRotation(rotationDegrees(pageAngle(page) + angle))
      })

      const blob = await savePdf(source)
      setResult({
        blob,
        filename: `${baseName(entry.file.name)}-rotated.pdf`,
        before: entry.file.size,
        note: `${pages.length} page${pages.length === 1 ? '' : 's'} turned ${angle}°`,
      })
    })

  return (
    <div className="space-y-4">
      <FilePicker
        value={entry}
        onChange={(value) => {
          setEntry(value)
          setResult(null)
          setRange('1')
        }}
        busy={job.busy}
        title="Drop a PDF to rotate"
        hint="Turn everything, or only the pages you type."
      />

      {job.error && <Notice>{job.error}</Notice>}

      {entry && (
        <div className="glass space-y-5 rounded-3xl p-5">
          <div>
            <span className="label">Angle</span>
            <div className="grid gap-2 sm:grid-cols-3">
              {angles.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setAngle(option.value)}
                  aria-pressed={angle === option.value}
                  className={cn(
                    'flex items-center gap-2 rounded-2xl border px-4 py-3 text-left text-sm transition',
                    angle === option.value
                      ? 'border-cyan-400/50 bg-cyan-400/10 text-white'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25',
                  )}
                >
                  <RotateCw
                    className="h-4 w-4 shrink-0 text-cyan-300"
                    style={{ transform: `rotate(${option.value}deg)` }}
                  />
                  {option.label}
                </button>
              ))}
            </div>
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
            onClick={() => void rotate()}
            disabled={job.busy}
            className="btn-primary w-full !py-3"
          >
            {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCw className="h-4 w-4" />}
            {job.busy ? 'Rotating…' : 'Rotate PDF'}
          </button>
        </div>
      )}

      {result && (
        <ResultCard blob={result.blob} filename={result.filename} before={result.before} note={result.note} />
      )}
    </div>
  )
}
