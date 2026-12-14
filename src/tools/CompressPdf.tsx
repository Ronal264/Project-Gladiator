import { useState } from 'react'
import { Loader2, Minimize2 } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import { rasterizeToPdf } from '../lib/pdfText'
import { baseName, cn } from '../lib/utils'

type Result = { blob: Blob; filename: string; before: number; note: string }

const presets = [
  { id: 'high', label: 'Best quality', note: 'Clear text and pictures', scale: 2, quality: 0.85 },
  { id: 'balanced', label: 'Balanced', note: 'Good for email', scale: 1.4, quality: 0.7 },
  { id: 'small', label: 'Smallest', note: 'Quick sharing', scale: 1, quality: 0.5 },
] as const

type PresetId = (typeof presets)[number]['id']

export default function CompressPdf() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [preset, setPreset] = useState<PresetId>('balanced')
  const [progress, setProgress] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()

  const build = () =>
    job.run(async () => {
      if (!entry) return
      const choice = presets.find((item) => item.id === preset) ?? presets[1]
      setProgress('Preparing…')
      const blob = await rasterizeToPdf(entry.file, entry.password, {
        scale: choice.scale,
        quality: choice.quality,
        format: 'jpeg',
        onProgress: (done, total) => setProgress(`Compressing page ${done} of ${total}…`),
      })
      setProgress(null)
      const bigger = blob.size >= entry.file.size
      setResult({
        blob,
        filename: `${baseName(entry.file.name)}-compressed.pdf`,
        before: entry.file.size,
        note: bigger
          ? `${entry.pages} pages · this file is mostly text, so it cannot get smaller`
          : `${entry.pages} pages · ${choice.label.toLowerCase()}`,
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
        title="Drop a PDF to compress"
        hint="Pick a quality below. The pages are redrawn with smaller pictures."
      />

      {job.error && <Notice>{job.error}</Notice>}

      {entry && (
        <div className="glass space-y-5 rounded-3xl p-5">
          <div>
            <span className="label">Quality</span>
            <div className="grid gap-2 sm:grid-cols-3">
              {presets.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreset(item.id)}
                  aria-pressed={preset === item.id}
                  className={cn(
                    'rounded-2xl border px-4 py-3 text-left transition',
                    preset === item.id
                      ? 'border-cyan-400/40 bg-cyan-400/10'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]',
                  )}
                >
                  <span className="block text-sm font-semibold text-white">{item.label}</span>
                  <span className="mt-0.5 block text-[11px] text-slate-400">{item.note}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2 text-[11px] leading-relaxed text-amber-100/90">
            Pages become pictures, so the text is no longer selectable. The file gets much smaller —
            good for email and the web.
          </p>

          {progress && <p className="text-[11px] text-cyan-200">{progress}</p>}

          <button
            type="button"
            onClick={() => void build()}
            disabled={job.busy}
            className="btn-primary w-full !py-3"
          >
            {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Minimize2 className="h-4 w-4" />}
            {job.busy ? 'Compressing…' : 'Compress PDF'}
          </button>
        </div>
      )}

      {result && (
        <ResultCard blob={result.blob} filename={result.filename} before={result.before} note={result.note} />
      )}
    </div>
  )
}
