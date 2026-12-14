import { useRef, useState, type ReactNode } from 'react'
import { UploadCloud } from 'lucide-react'
import { cn } from '../lib/utils'

type DropzoneProps = {
  accept: string
  multiple?: boolean
  onFiles: (files: File[]) => void
  title: string
  hint: string
  disabled?: boolean
  compact?: boolean
  icon?: ReactNode
}

export default function Dropzone({
  accept,
  multiple = true,
  onFiles,
  title,
  hint,
  disabled = false,
  compact = false,
  icon,
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const depth = useRef(0)
  const [dragging, setDragging] = useState(false)

  const emit = (list: FileList | null) => {
    if (!list?.length) return
    onFiles(Array.from(list))
  }

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      onClick={() => {
        if (!disabled) inputRef.current?.click()
      }}
      onKeyDown={(event) => {
        if (disabled) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          inputRef.current?.click()
        }
      }}
      onDragEnter={(event) => {
        event.preventDefault()
        if (disabled) return
        depth.current += 1
        setDragging(true)
      }}
      onDragOver={(event) => {
        event.preventDefault()
      }}
      onDragLeave={(event) => {
        event.preventDefault()
        depth.current = Math.max(0, depth.current - 1)
        if (depth.current === 0) setDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        depth.current = 0
        setDragging(false)
        if (!disabled) emit(event.dataTransfer.files)
      }}
      className={cn(
        'group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed px-6 text-center transition duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60',
        compact ? 'py-8' : 'py-14',
        dragging
          ? 'border-cyan-400/70 bg-cyan-400/[0.07] shadow-[0_0_60px_-20px_rgba(34,211,238,0.8)]'
          : 'border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]',
        disabled && 'pointer-events-none opacity-60',
      )}
    >
      <div
        className={cn(
          'pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.16),transparent_70%)] transition duration-500',
          dragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
        )}
      />
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => {
          emit(event.target.files)
          event.target.value = ''
        }}
      />

      <span
        className={cn(
          'relative grid place-items-center rounded-2xl border border-white/10 bg-white/[0.05] text-cyan-200 transition duration-300',
          compact ? 'h-11 w-11' : 'h-14 w-14',
          dragging && 'scale-110 border-cyan-300/40 bg-cyan-400/10',
        )}
      >
        {icon ?? <UploadCloud className={compact ? 'h-5 w-5' : 'h-6 w-6'} strokeWidth={1.8} />}
      </span>
      <p className="relative mt-4 text-sm font-semibold text-white">{title}</p>
      <p className="relative mt-1.5 max-w-sm text-xs leading-relaxed text-slate-400">{hint}</p>
      <span className="relative mt-4 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-400">
        Browse files
      </span>
    </div>
  )
}
