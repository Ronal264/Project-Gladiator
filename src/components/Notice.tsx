import { AlertTriangle, Info } from 'lucide-react'
import { cn } from '../lib/utils'

export default function Notice({
  children,
  tone = 'error',
  className,
}: {
  children: React.ReactNode
  tone?: 'error' | 'info'
  className?: string
}) {
  const Icon = tone === 'error' ? AlertTriangle : Info
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs leading-relaxed',
        tone === 'error'
          ? 'border-rose-400/20 bg-rose-500/[0.08] text-rose-100'
          : 'border-cyan-400/20 bg-cyan-400/[0.06] text-cyan-100',
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  )
}
