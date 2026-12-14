import { useState } from 'react'
import { FileImage, Loader2 } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import { renderPage, withPdf } from '../lib/pdfText'
import { baseName, cn } from '../lib/utils'

type Result = { blob: Blob; filename: string; note: string }

const resolutions = [
  { id: 96, label: 'Screen', note: '96 DPI · small' },
  { id: 150, label: 'Good', note: '150 DPI · balanced' },
  { id: 300, label: 'Print', note: '300 DPI · large' },
] as const

export default function PdfToImages() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [format, setFormat] = useState<'png' | 'jpeg'>('png')
  const [dpi, setDpi] = useState<number>(150)
  const [progress, setProgress] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()

  const build = () =>
    job.run(async () => {
      if (!entry) return
      const scale = dpi / 72
      const ext = format === 'png' ? 'png' : 'jpg'

      const images = await withPdf(entry.file, entry.password, async (doc) => {
        const list: { name: string; blob: Blob }[] = []
        for (let index = 1; index <= doc.numPages; index += 1) {
          setProgress(`Drawing page ${index} of ${doc.numPages}…`)
          const page = await renderPage(doc, index, { scale, format, quality: 0.92 })
          list.push({ name: `page-${String(index).padStart(2, '0')}.${ext}`, blob: page.blob })
        }
        return list
      })
      setProgress(null)

      if (images.length === 1) {
        setResult({
          blob: images[0].blob,
          filename: `${baseName(entry.file.name)}-page-1.${ext}`,
          note: `${dpi} DPI`,
        })
        return
      }

      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      images.forEach((image) => zip.file(image.name, image.blob))
      const blob = await zip.generateAsync({ type: 'blob' })
      setResult({
        blob,
        filename: `${baseName(entry.file.name)}-images.zip`,
        note: `${images.length} ${ext.toUpperCase()} files · ${dpi} DPI`,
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
        title="Drop a PDF to turn into pictures"
        hint="Each page becomes one image. Many pages come back in a ZIP."
      />

      {job.error && <Notice>{job.error}</Notice>}

      {entry && (
        <div className="glass space-y-5 rounded-3xl p-5">
          <div>
            <span className="label">Format</span>
            <div className="flex flex-wrap gap-2">
              {(['png', 'jpeg'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFormat(option)}
                  className={cn('chip', format === option && 'chip-active')}
                >
                  {option === 'png' ? 'PNG · sharp' : 'JPG · smaller'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="label">Resolution</span>
            <div className="grid gap-2 sm:grid-cols-3">
              {resolutions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setDpi(option.id)}
                  className={cn(
                    'rounded-2xl border px-4 py-3 text-left transition',
                    dpi === option.id
                      ? 'border-cyan-400/40 bg-cyan-400/10'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/20',
                  )}
                >
                  <span className="block text-sm font-semibold text-white">{option.label}</span>
                  <span className="mt-0.5 block text-[11px] text-slate-400">{option.note}</span>
                </button>
              ))}
            </div>
          </div>

          {progress && <p className="text-[11px] text-cyan-200">{progress}</p>}

          <button
            type="button"
            onClick={() => void build()}
            disabled={job.busy}
            className="btn-primary w-full !py-3"
          >
            {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileImage className="h-4 w-4" />}
            {job.busy ? 'Drawing pages…' : `Turn ${entry.pages} page${entry.pages === 1 ? '' : 's'} into images`}
          </button>
        </div>
      )}

      {result && (
        <ResultCard blob={result.blob} filename={result.filename} before={entry?.file.size ?? 0} note={result.note} compare={false} />
      )}
    </div>
  )
}
