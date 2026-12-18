import { ArrowUpRight, Star } from 'lucide-react'
import { getCategory, type Accent, type Tool } from '../config/site'
import { cn } from '../lib/utils'

export const accentStyles: Record<
  Accent,
  { icon: string; glow: string; dot: string; badge: string; chip: string; line: string }
> = {
  rose: {
    icon: 'border-rose-300/25 bg-rose-400/10 text-rose-200',
    glow: 'from-rose-400/30',
    dot: 'bg-rose-400',
    badge: 'border-rose-300/30 bg-rose-400/10 text-rose-100',
    chip: 'border-rose-300/50 bg-rose-400/15 text-rose-50 shadow-[0_0_24px_-10px_rgba(251,113,133,0.95)]',
    line: 'via-rose-300/70',
  },
  cyan: {
    icon: 'border-cyan-300/25 bg-cyan-400/10 text-cyan-200',
    glow: 'from-cyan-400/30',
    dot: 'bg-cyan-400',
    badge: 'border-cyan-300/30 bg-cyan-400/10 text-cyan-100',
    chip: 'border-cyan-300/50 bg-cyan-400/15 text-cyan-50 shadow-[0_0_24px_-10px_rgba(34,211,238,0.95)]',
    line: 'via-cyan-300/70',
  },
  emerald: {
    icon: 'border-emerald-300/25 bg-emerald-400/10 text-emerald-200',
    glow: 'from-emerald-400/30',
    dot: 'bg-emerald-400',
    badge: 'border-emerald-300/30 bg-emerald-400/10 text-emerald-100',
    chip: 'border-emerald-300/50 bg-emerald-400/15 text-emerald-50 shadow-[0_0_24px_-10px_rgba(52,211,153,0.95)]',
    line: 'via-emerald-300/70',
  },
  violet: {
    icon: 'border-violet-300/25 bg-violet-400/10 text-violet-200',
    glow: 'from-violet-400/30',
    dot: 'bg-violet-400',
    badge: 'border-violet-300/30 bg-violet-400/10 text-violet-100',
    chip: 'border-violet-300/50 bg-violet-400/15 text-violet-50 shadow-[0_0_24px_-10px_rgba(167,139,250,0.95)]',
    line: 'via-violet-300/70',
  },
  sky: {
    icon: 'border-sky-300/25 bg-sky-400/10 text-sky-200',
    glow: 'from-sky-400/30',
    dot: 'bg-sky-400',
    badge: 'border-sky-300/30 bg-sky-400/10 text-sky-100',
    chip: 'border-sky-300/50 bg-sky-400/15 text-sky-50 shadow-[0_0_24px_-10px_rgba(56,189,248,0.95)]',
    line: 'via-sky-300/70',
  },
  amber: {
    icon: 'border-amber-300/25 bg-amber-400/10 text-amber-200',
    glow: 'from-amber-300/30',
    dot: 'bg-amber-300',
    badge: 'border-amber-300/30 bg-amber-400/10 text-amber-100',
    chip: 'border-amber-300/50 bg-amber-400/15 text-amber-50 shadow-[0_0_24px_-10px_rgba(252,211,77,0.95)]',
    line: 'via-amber-300/70',
  },
}

type ToolCardProps = {
  tool: Tool
  onOpen: () => void
  index?: number
  favorite?: boolean
  onToggleFavorite?: () => void
}

export default function ToolCard({
  tool,
  onOpen,
  index = 0,
  favorite = false,
  onToggleFavorite,
}: ToolCardProps) {
  const category = getCategory(tool.category)
  const accent = accentStyles[category.accent]

  return (
    <div
      style={{ animationDelay: `${Math.min(index, 9) * 40}ms` }}
      className="group animate-card-in relative overflow-hidden rounded-2xl glass inner-highlight glow-border transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:shadow-[0_18px_45px_-22px_rgba(34,211,238,0.55)] active:translate-y-0"
    >
      <div
        className={cn(
          'pointer-events-none absolute -inset-x-8 -top-16 h-32 bg-gradient-to-b to-transparent opacity-0 blur-2xl transition duration-500 group-hover:opacity-100',
          accent.glow,
        )}
      />
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.07] to-transparent transition-transform duration-700 group-hover:translate-x-full" />

      <button
        type="button"
        onClick={onOpen}
        className={cn(
          'relative flex w-full items-start gap-3.5 p-4 text-left active:scale-[0.995]',
          onToggleFavorite ? 'pr-12' : 'pr-10',
        )}
        aria-label={`Open ${tool.name}`}
      >
        <span
          className={cn(
            'relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition duration-300 group-hover:scale-105 group-hover:rotate-[-4deg]',
            accent.icon,
          )}
        >
          <tool.icon className="h-5 w-5" strokeWidth={1.9} />
        </span>

        <span className="relative min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="font-display text-sm font-semibold tracking-tight text-white">
              {tool.name}
            </span>
            {tool.popular && (
              <span
                className={cn('h-1.5 w-1.5 shrink-0 rounded-full shadow-[0_0_8px_currentColor]', accent.dot)}
                title="Popular tool"
              />
            )}
          </span>
          <span className="mt-1 block text-xs leading-relaxed text-slate-400 line-clamp-2">
            {tool.short}
          </span>
        </span>
      </button>

      {onToggleFavorite ? (
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={favorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
          aria-pressed={favorite}
          title={favorite ? 'Remove from favorites' : 'Add to favorites'}
          className={cn(
            'absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border transition',
            favorite
              ? 'border-amber-300/40 bg-amber-400/15 text-amber-200'
              : 'border-white/10 bg-white/[0.04] text-slate-500 hover:border-white/25 hover:text-white',
          )}
        >
          <Star className="h-4 w-4" fill={favorite ? 'currentColor' : 'none'} />
        </button>
      ) : (
        <ArrowUpRight className="pointer-events-none absolute right-4 top-4 h-4 w-4 text-slate-600 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
      )}
    </div>
  )
}
