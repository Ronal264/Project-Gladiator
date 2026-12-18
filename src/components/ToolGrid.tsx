import { SearchX } from 'lucide-react'
import { categories, getCategory, type CategoryId, type Tool, type ToolId } from '../config/site'
import ToolCard, { accentStyles } from './ToolCard'
import { cn } from '../lib/utils'

type ToolGridProps = {
  tools: Tool[]
  query: string
  category: 'all' | CategoryId
  onOpen: (id: ToolId) => void
  favorites: ToolId[]
  onToggleFavorite?: (id: ToolId) => void
  onReset: () => void
}

type GridProps = {
  items: Tool[]
  onOpen: (id: ToolId) => void
  favorites: ToolId[]
  onToggleFavorite?: (id: ToolId) => void
}

function Grid({ items, onOpen, favorites, onToggleFavorite }: GridProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((tool, index) => (
        <ToolCard
          key={tool.id}
          tool={tool}
          index={index}
          onOpen={() => onOpen(tool.id)}
          favorite={favorites.includes(tool.id)}
          onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(tool.id) : undefined}
        />
      ))}
    </div>
  )
}

export default function ToolGrid({
  tools,
  query,
  category,
  onOpen,
  favorites,
  onToggleFavorite,
  onReset,
}: ToolGridProps) {
  const grouped = !query && category === 'all'

  if (!tools.length) {
    return (
      <div className="glass flex flex-col items-center gap-3 rounded-3xl px-6 py-16 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-slate-400">
          <SearchX className="h-5 w-5" />
        </span>
        <p className="text-sm font-semibold text-white">No PDF tool matches that search</p>
        <p className="max-w-sm text-sm text-slate-400">
          Try a word such as merge, rotate, sign or text.
        </p>
        <button type="button" onClick={onReset} className="btn-secondary mt-1">
          Show all tools
        </button>
      </div>
    )
  }

  if (!grouped) {
    const listCategory = getCategory(category as CategoryId)
    const accent = accentStyles[listCategory.accent]
    return (
      <section className="scroll-mt-28">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl border', accent.icon)}>
              <listCategory.icon className="h-5 w-5" strokeWidth={1.9} />
            </span>
            <div>
              <p className={cn('text-[11px] font-semibold uppercase tracking-[0.2em]', accent.badge.split(' ').pop())}>
                {query ? 'Search' : listCategory.label}
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
                {query ? `Results for “${query}”` : listCategory.short}
              </h2>
            </div>
          </div>
          <span
            className={cn(
              'shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
              query ? 'border-white/10 bg-white/[0.04] text-slate-400' : accent.badge,
            )}
          >
            {tools.length} tools
          </span>
        </div>
        <Grid
          items={tools}
          onOpen={onOpen}
          favorites={favorites}
          onToggleFavorite={onToggleFavorite}
        />
      </section>
    )
  }

  return (
    <div className="space-y-9">
      {categories.map((item) => {
        const list = tools.filter((tool) => tool.category === item.id)
        if (!list.length) return null
        const accent = accentStyles[item.accent]
        return (
          <section key={item.id} id={item.id} className="scroll-mt-32">
            <div className="mb-3 flex items-center gap-2.5">
              <span className={cn('grid h-8 w-8 place-items-center rounded-lg border', accent.icon)}>
                <item.icon className="h-4 w-4" strokeWidth={1.9} />
              </span>
              <h2 className="font-display text-base font-semibold tracking-tight text-white">
                {item.label}
              </h2>
              <span
                className={cn(
                  'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                  accent.badge,
                )}
              >
                {list.length}
              </span>
              <span className="ml-1 hidden truncate text-xs text-slate-500 sm:block">{item.short}</span>
            </div>
            <Grid
              items={list}
              onOpen={onOpen}
              favorites={favorites}
              onToggleFavorite={onToggleFavorite}
            />
          </section>
        )
      })}
    </div>
  )
}
