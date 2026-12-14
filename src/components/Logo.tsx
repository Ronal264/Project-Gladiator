import { Zap } from 'lucide-react'
import { site } from '../config/site'
import { cn } from '../lib/utils'

export default function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-violet-500 shadow-[0_0_28px_-6px_rgba(99,102,241,0.9)]">
        <span className="absolute inset-[1.5px] rounded-[10.5px] bg-panel/90" />
        <Zap className="relative h-4 w-4 text-white" strokeWidth={2.5} />
      </span>
      <span className="font-display text-lg font-semibold tracking-tight text-white">{site.name}</span>
    </span>
  )
}
