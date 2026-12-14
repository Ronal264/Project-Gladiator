import { useState } from 'react'
import { Info } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Notice from '../components/Notice'
import { useJob } from '../hooks/useJob'
import { MM, openPdf, pageAngle, paperSizes } from '../lib/pdf'
import { formatBytes } from '../lib/utils'

type PageInfo = { page: number; size: string; angle: number }

type InfoState = {
  pages: PageInfo[]
  title: string
  author: string
  producer: string
  created: string
  mixed: boolean
}

const paperLabel = (width: number, height: number): string => {
  for (const value of Object.values(paperSizes)) {
    const portrait = Math.abs(width - value.width) < 3 && Math.abs(height - value.height) < 3
    const landscape = Math.abs(width - value.height) < 3 && Math.abs(height - value.width) < 3
    if (portrait) return `${value.label} portrait`
    if (landscape) return `${value.label} landscape`
  }
  return `${Math.round(width / MM)} × ${Math.round(height / MM)} mm`
}

export default function PdfInfo() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [info, setInfo] = useState<InfoState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const job = useJob()

  const load = async (value: PdfEntry | null) => {
    setEntry(value)
    setInfo(null)
    setError(null)
    if (!value) return
    try {
      const doc = await openPdf(value.file)
      const pages = doc.getPages().map((page, index) => {
        const { width, height } = page.getSize()
        return { page: index + 1, size: paperLabel(width, height), angle: pageAngle(page) }
      })
      const first = pages[0]?.size
      setInfo({
        pages,
        title: doc.getTitle() || '—',
        author: doc.getAuthor() || '—',
        producer: doc.getProducer() || '—',
        created: doc.getCreationDate()?.toLocaleString() ?? '—',
        mixed: pages.some((page) => page.size !== first),
      })
    } catch {
      setError('This PDF could not be opened. It may be damaged or locked.')
    }
  }

  return (
    <div className="space-y-4">
      <FilePicker
        value={entry}
        onChange={(value) => void load(value)}
        busy={job.busy}
        title="Drop a PDF to inspect"
        hint="Read page sizes, count and file details. Nothing is changed."
      />

      {error && <Notice>{error}</Notice>}

      {info && entry && (
        <div className="glass space-y-4 rounded-3xl p-5">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Stat label="Pages" value={`${info.pages.length}`} />
            <Stat label="File size" value={formatBytes(entry.file.size)} />
            <Stat
              label="Page size"
              value={info.mixed ? 'Mixed sizes' : info.pages[0]?.size ?? '—'}
            />
          </div>

          <dl className="grid gap-2 text-xs sm:grid-cols-2">
            {[
              ['Title', info.title],
              ['Author', info.author],
              ['Producer', info.producer],
              ['Created', info.created],
            ].map(([key, value]) => (
              <div key={key} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                <dt className="text-[10px] uppercase tracking-wider text-slate-500">{key}</dt>
                <dd className="mt-0.5 truncate text-slate-200" title={value}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div>
            <p className="label !mb-2">Every page</p>
            <div className="max-h-56 overflow-y-auto rounded-2xl border border-white/10 bg-black/20">
              <table className="w-full text-left text-[11px]">
                <thead className="sticky top-0 bg-panel/90 text-slate-500">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Page</th>
                    <th className="px-3 py-2 font-semibold">Size</th>
                    <th className="px-3 py-2 font-semibold">Rotation</th>
                  </tr>
                </thead>
                <tbody className="text-slate-300">
                  {info.pages.map((page) => (
                    <tr key={page.page} className="border-t border-white/5">
                      <td className="px-3 py-1.5">{page.page}</td>
                      <td className="px-3 py-1.5">{page.size}</td>
                      <td className="px-3 py-1.5">{page.angle}°</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {info.mixed && (
            <Notice tone="info">
              This file mixes page sizes. Use Resize Pages to make every page the same.
            </Notice>
          )}

          <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Info className="h-3.5 w-3.5" /> Read only. Your file is unchanged.
          </p>
        </div>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
      <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-0.5 truncate font-display text-sm font-semibold text-white" title={value}>
        {value}
      </p>
    </div>
  )
}
