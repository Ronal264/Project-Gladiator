import { useState } from 'react'
import { Crop, Loader2 } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import { MM, openPdf, parsePages, savePdf } from '../lib/pdf'
import { baseName, cn } from '../lib/utils'

type Result = { blob: Blob; filename: string; before: number; note: string }

const sides = [
  { key: 'top', label: 'Top' },
  { key: 'right', label: 'Right' },
  { key: 'bottom', label: 'Bottom' },
  { key: 'left', label: 'Left' },
] as const

type Side = (typeof sides)[number]['key']

export default function CropPdf() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [margins, setMargins] = useState<Record<Side, number>>({
    top: 10,
    right: 10,
    bottom: 10,
    left: 10,
  })
  const [unit, setUnit] = useState<'mm' | 'pt'>('mm')
  const [scope, setScope] = useState<'all' | 'range'>('all')
  const [range, setRange] = useState('1')
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()

  const crop = () =>
    job.run(async () => {
      if (!entry) return
      const factor = unit === 'mm' ? MM : 1
      const source = await openPdf(entry.file)
      const targets =
        scope === 'all'
          ? source.getPageIndices()
          : (() => {
              const parsed = parsePages(range, entry.pages)
              if ('error' in parsed) throw new Error(parsed.error)
              return parsed.pages.map((page) => page - 1)
            })()

      let cropped = 0
      for (const index of targets) {
        const page = source.getPage(index)
        const { width, height } = page.getSize()
        const left = margins.left * factor
        const right = margins.right * factor
        const bottom = margins.bottom * factor
        const top = margins.top * factor
        const nextWidth = width - left - right
        const nextHeight = height - bottom - top
        if (nextWidth < 40 || nextHeight < 40) continue
        page.setMediaBox(left, bottom, nextWidth, nextHeight)
        page.setCropBox(left, bottom, nextWidth, nextHeight)
        cropped += 1
      }

      if (!cropped) throw new Error('The margins are too large for these pages. Use smaller values.')

      const blob = await savePdf(source)
      setResult({
        blob,
        filename: `${baseName(entry.file.name)}-cropped.pdf`,
        before: entry.file.size,
        note: `${cropped} page${cropped === 1 ? '' : 's'} cropped`,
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
        title="Drop a PDF to crop"
        hint="Trim scanner borders and extra white space."
      />

      {job.error && <Notice>{job.error}</Notice>}

      {entry && (
        <div className="glass space-y-5 rounded-3xl p-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label !mb-0">Cut from each side</span>
              <div className="flex gap-1 rounded-full border border-white/10 bg-black/30 p-1">
                {(['mm', 'pt'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setUnit(option)}
                    className={cn(
                      'rounded-full px-3 py-1 text-[11px] font-semibold transition',
                      unit === option ? 'bg-cyan-400/20 text-cyan-100' : 'text-slate-400',
                    )}
                  >
                    {option === 'mm' ? 'mm' : 'points'}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {sides.map((side) => (
                <label key={side.key} className="text-xs text-slate-400">
                  {side.label}
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={margins[side.key]}
                    onChange={(event) =>
                      setMargins((prev) => ({
                        ...prev,
                        [side.key]: Math.max(0, Number(event.target.value) || 0),
                      }))
                    }
                    className="field mt-1 !py-2 text-sm"
                  />
                </label>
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
            onClick={() => void crop()}
            disabled={job.busy}
            className="btn-primary w-full !py-3"
          >
            {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crop className="h-4 w-4" />}
            {job.busy ? 'Cropping…' : 'Crop PDF'}
          </button>
        </div>
      )}

      {result && (
        <ResultCard blob={result.blob} filename={result.filename} before={result.before} note={result.note} />
      )}
    </div>
  )
}
