import { useState } from 'react'
import { CheckCircle2, Download, RefreshCw } from 'lucide-react'
import { cn, downloadBlob, formatBytes, savingsPercent, safeFilename } from '../lib/utils'

export function SizeCompare({ before, after }: { before: number; after: number }) {
  const saved = savingsPercent(before, after)
  const same = Math.abs(saved) < 3
  const grew = !same && saved < 0

  return (
    <div className="grid grid-cols-3 gap-2">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-center">
        <p className="text-[10px] uppercase tracking-wider text-slate-500">Before</p>
        <p className="mt-1 font-display text-sm font-semibold text-slate-200">{formatBytes(before)}</p>
      </div>
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-center">
        <p className="text-[10px] uppercase tracking-wider text-slate-500">After</p>
        <p className="mt-1 font-display text-sm font-semibold text-white">{formatBytes(after)}</p>
      </div>
      <div
        className={cn(
          'rounded-2xl border px-3 py-2.5 text-center',
          same
            ? 'border-white/10 bg-white/[0.03]'
            : grew
              ? 'border-amber-400/25 bg-amber-400/[0.08]'
              : 'border-emerald-400/25 bg-emerald-400/[0.08]',
        )}
      >
        <p
          className={cn(
            'text-[10px] uppercase tracking-wider',
            same ? 'text-slate-500' : grew ? 'text-amber-200/80' : 'text-emerald-200/80',
          )}
        >
          {same ? 'Size' : grew ? 'Larger' : 'Saved'}
        </p>
        <p
          className={cn(
            'mt-1 font-display text-sm font-semibold',
            same ? 'text-slate-300' : grew ? 'text-amber-100' : 'text-emerald-100',
          )}
        >
          {same ? 'Same' : `${Math.abs(saved)}%`}
        </p>
      </div>
    </div>
  )
}

type ResultCardProps = {
  blob: Blob
  filename: string
  before: number
  note?: string
  compare?: boolean
}

export default function ResultCard({ blob, filename, before, note, compare = true }: ResultCardProps) {
  const [saved, setSaved] = useState(false)
  const name = safeFilename(filename)

  const save = () => {
    downloadBlob(blob, name)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="glass animate-pop rounded-3xl p-5 ring-1 ring-emerald-400/10">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
          <CheckCircle2 className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white">Your file is ready</p>
          <p className="truncate text-xs text-slate-400">
            {name}
            {note ? ` · ${note}` : ''}
          </p>
        </div>
      </div>

      {compare ? (
        <div className="mt-4">
          <SizeCompare before={before} after={blob.size} />
        </div>
      ) : (
        <p className="mt-3 text-xs text-slate-400">New file · {formatBytes(blob.size)}</p>
      )}

      <button type="button" onClick={save} className="btn-primary mt-4 w-full !py-3">
        {saved ? <RefreshCw className="h-4 w-4" /> : <Download className="h-4 w-4" />}
        {saved ? 'Saved — download again' : 'Download'}
      </button>
      <p className="mt-2 text-center text-[11px] text-slate-500">
        If nothing happens, click Download again. The file is built in memory on your device.
      </p>
    </div>
  )
}
