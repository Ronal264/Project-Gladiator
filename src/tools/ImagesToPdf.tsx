import { useEffect, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { ArrowDown, ArrowUp, Images, Loader2, Trash2 } from 'lucide-react'
import Dropzone from '../components/Dropzone'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import { embedImage, paperSizes, savePdf, type PaperKey } from '../lib/pdf'
import { cn, formatBytes, uid } from '../lib/utils'

type Item = { id: string; file: File }
type Result = { blob: Blob; filename: string; before: number; note: string }

const papers = Object.entries(paperSizes) as [PaperKey, { label: string; width: number; height: number }][]

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

export default function ImagesToPdf() {
  const [items, setItems] = useState<Item[]>([])
  const [paper, setPaper] = useState<PaperKey | 'auto'>('a4')
  const [margin, setMargin] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()

  const totalSize = items.reduce((sum, item) => sum + item.file.size, 0)

  const addFiles = (files: File[]) => {
    const images = files.filter(isImage)
    if (!images.length) {
      job.setError('Use PNG or JPG images. Other formats are not supported here.')
      return
    }
    if (images.length < files.length) {
      job.setError(`${files.length - images.length} file(s) were skipped. Use PNG or JPG images.`)
    }
    setItems((prev) => [...prev, ...images.map((file) => ({ id: uid(), file }))])
    setResult(null)
  }

  const build = () =>
    job.run(async () => {
      if (!items.length) throw new Error('Add at least one image.')
      const doc = await PDFDocument.create()

      for (const item of items) {
        const image = await embedImage(doc, item.file)
        if (paper === 'auto') {
          const page = doc.addPage([image.width, image.height])
          page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height })
          continue
        }
        const size = paperSizes[paper]
        const page = doc.addPage([size.width, size.height])
        const boxWidth = size.width - margin * 2
        const boxHeight = size.height - margin * 2
        const scale = Math.min(boxWidth / image.width, boxHeight / image.height)
        const width = image.width * scale
        const height = image.height * scale
        page.drawImage(image, {
          x: (size.width - width) / 2,
          y: (size.height - height) / 2,
          width,
          height,
        })
      }

      const blob = await savePdf(doc)
      setResult({
        blob,
        filename: 'images.pdf',
        before: totalSize,
        note: `${items.length} image${items.length === 1 ? '' : 's'} · ${doc.getPageCount()} pages`,
      })
    })

  return (
    <div className="space-y-4">
      <Dropzone
        accept="image/png,image/jpeg,.png,.jpg,.jpeg"
        onFiles={addFiles}
        title="Drop your images here"
        hint="JPG and PNG. Add many at once and set the order below."
        disabled={job.busy}
        icon={<Images className="h-6 w-6" strokeWidth={1.8} />}
      />

      {job.error && <Notice>{job.error}</Notice>}

      {items.length > 0 && (
        <div className="glass space-y-4 rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {items.length} image{items.length === 1 ? '' : 's'} · {formatBytes(totalSize)}
            </p>
            <button
              type="button"
              onClick={() => {
                setItems([])
                setResult(null)
              }}
              className="text-xs text-slate-400 transition hover:text-rose-300"
            >
              Clear all
            </button>
          </div>

          <ul className="space-y-2">
            {items.map((item, index) => (
              <li
                key={item.id}
                className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2"
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-cyan-400/25 bg-cyan-400/10 text-[10px] font-bold text-cyan-200">
                  {index + 1}
                </span>
                <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-black/40">
                  <Thumb file={item.file} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-slate-100">{item.file.name}</p>
                  <p className="text-[11px] text-slate-500">{formatBytes(item.file.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setItems((prev) => move(prev, index, index - 1))}
                  disabled={index === 0}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-white/10 hover:text-white disabled:opacity-30"
                  aria-label="Move up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setItems((prev) => move(prev, index, index + 1))}
                  disabled={index === items.length - 1}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-white/10 hover:text-white disabled:opacity-30"
                  aria-label="Move down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((entry) => entry.id !== item.id))}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                  aria-label="Remove image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>

          <div>
            <span className="label">Page size</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPaper('auto')}
                className={cn('chip', paper === 'auto' && 'chip-active')}
              >
                Fit to image
              </button>
              {papers.map(([key, value]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPaper(key)}
                  className={cn('chip', paper === key && 'chip-active')}
                >
                  {value.label}
                </button>
              ))}
            </div>
          </div>

          {paper !== 'auto' && (
            <label className="block text-xs text-slate-400">
              Margin ({margin}pt)
              <input
                type="range"
                min={0}
                max={60}
                value={margin}
                onChange={(event) => setMargin(Number(event.target.value))}
                className="mt-2"
              />
            </label>
          )}

          <button
            type="button"
            onClick={() => void build()}
            disabled={job.busy}
            className="btn-primary w-full !py-3"
          >
            {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Images className="h-4 w-4" />}
            {job.busy ? 'Building PDF…' : 'Create PDF'}
          </button>
        </div>
      )}

      {result && (
        <ResultCard
          blob={result.blob}
          filename={result.filename}
          before={result.before}
          note={result.note}
          compare={false}
        />
      )}
    </div>
  )
}

function isImage(file: File): boolean {
  return /image\/(png|jpeg)/.test(file.type) || /\.(png|jpe?g)$/i.test(file.name)
}

function Thumb({ file }: { file: File }) {
  const [url] = useState(() => URL.createObjectURL(file))
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  return <img src={url} alt="" className="h-full w-full object-cover" />
}
