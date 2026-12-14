import { useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { Copy, Loader2, RotateCw, Save, Trash2 } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import { openPdf, pageAngle, rotationDegrees, savePdf } from '../lib/pdf'
import { baseName, cn } from '../lib/utils'

type Tile = { id: string; page: number; angle: number }
type Result = { blob: Blob; filename: string; before: number; note: string }

export default function OrganizePages() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [tiles, setTiles] = useState<Tile[]>([])
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()
  const dragFrom = useRef<number | null>(null)

  const load = async (value: PdfEntry | null) => {
    setEntry(value)
    setResult(null)
    if (!value) {
      setTiles([])
      return
    }
    const doc = await openPdf(value.file)
    setTiles(
      doc.getPageIndices().map((index) => ({
        id: `p-${index}-${Math.random().toString(36).slice(2, 7)}`,
        page: index + 1,
        angle: pageAngle(doc.getPage(index)),
      })),
    )
  }

  const move = (to: number) => {
    const from = dragFrom.current
    dragFrom.current = null
    if (from === null || from === to) return
    setTiles((prev) => {
      const next = [...prev]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      return next
    })
    setResult(null)
  }

  const save = () =>
    job.run(async () => {
      if (!entry || !tiles.length) return
      const source = await openPdf(entry.file)
      const output = await PDFDocument.create()
      for (const tile of tiles) {
        const [copied] = await output.copyPages(source, [tile.page - 1])
        copied.setRotation(rotationDegrees(tile.angle))
        output.addPage(copied)
      }
      const blob = await savePdf(output)
      setResult({
        blob,
        filename: `${baseName(entry.file.name)}-organized.pdf`,
        before: entry.file.size,
        note: `${tiles.length} pages`,
      })
    })

  return (
    <div className="space-y-4">
      <FilePicker
        value={entry}
        onChange={(value) => void load(value)}
        busy={job.busy}
        title="Drop a PDF to organize"
        hint="Drag pages to reorder, rotate them, or delete the ones you do not need."
      />

      {job.error && <Notice>{job.error}</Notice>}

      {entry && tiles.length > 0 && (
        <div className="glass space-y-4 rounded-3xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="label !mb-0">
              {tiles.length} pages · new order {tiles[0]?.page}
              {tiles.length > 1 ? ` → ${tiles[tiles.length - 1]?.page}` : ''}
            </span>
            <button
              type="button"
              onClick={() => void load(entry)}
              className="chip !py-1"
              disabled={job.busy}
            >
              Reset order
            </button>
          </div>

          <div className="grid max-h-[26rem] grid-cols-4 gap-2 overflow-y-auto rounded-2xl border border-white/10 bg-black/20 p-2 sm:grid-cols-6">
            {tiles.map((tile, index) => (
              <div
                key={tile.id}
                draggable={!job.busy}
                onDragStart={() => {
                  dragFrom.current = index
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  move(index)
                }}
                className="group relative"
              >
                <div
                  className={cn(
                    'relative grid aspect-[3/4] place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-sm font-semibold text-slate-200 transition',
                    'hover:border-cyan-400/40 hover:bg-cyan-400/10',
                  )}
                >
                  <span className="absolute left-1 top-1 text-[9px] font-bold text-cyan-300/80">
                    {index + 1}
                  </span>
                  <span
                    className="font-display text-base text-slate-300"
                    style={{ transform: `rotate(${tile.angle}deg)` }}
                  >
                    {tile.page}
                  </span>
                </div>

                <div className="absolute inset-x-1 bottom-1 flex items-center justify-center gap-0.5 rounded-lg bg-black/70 p-0.5 opacity-0 backdrop-blur transition group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() =>
                      setTiles((prev) =>
                        prev.map((item, i) =>
                          i === index ? { ...item, angle: (item.angle + 90) % 360 } : item,
                        ),
                      )
                    }
                    className="rounded p-1 text-slate-300 hover:bg-white/15 hover:text-white"
                    aria-label={`Rotate page ${tile.page}`}
                  >
                    <RotateCw className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTiles((prev) => {
                        const next = [...prev]
                        next.splice(index + 1, 0, {
                          ...tile,
                          id: `p-${tile.page}-${Math.random().toString(36).slice(2, 7)}`,
                        })
                        return next
                      })
                    }
                    className="rounded p-1 text-slate-300 hover:bg-white/15 hover:text-white"
                    aria-label={`Duplicate page ${tile.page}`}
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTiles((prev) => prev.filter((item) => item.id !== tile.id))}
                    className="rounded p-1 text-slate-300 hover:bg-rose-500/25 hover:text-rose-200"
                    aria-label={`Delete page ${tile.page}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-slate-500">
            Drag a tile to move it. Hover a tile for rotate, duplicate and delete.
          </p>

          <button
            type="button"
            onClick={() => void save()}
            disabled={job.busy || !tiles.length}
            className="btn-primary w-full !py-3"
          >
            {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {job.busy ? 'Saving…' : 'Save new PDF'}
          </button>
        </div>
      )}

      {result && (
        <ResultCard blob={result.blob} filename={result.filename} before={result.before} note={result.note} />
      )}
    </div>
  )
}
