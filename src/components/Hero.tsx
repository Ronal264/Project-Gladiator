import { useEffect, useMemo, useRef, useState } from 'react'
import { CornerDownLeft, History, Search, ShieldCheck, Sparkles, Star, WifiOff, Zap } from 'lucide-react'
import {
  getCategory,
  getTool,
  popularTools,
  site,
  toolCount,
  type Tool,
  type ToolId,
} from '../config/site'
import { cn } from '../lib/utils'
import { accentStyles } from './ToolCard'

type HeroProps = {
  query: string
  onQueryChange: (value: string) => void
  onOpenTool: (id: ToolId) => void
  results: Tool[]
  recent: ToolId[]
  favorites: ToolId[]
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.userAgent)
const shortcut = isMac ? '⌘ K' : 'Ctrl K'

export default function Hero({ query, onQueryChange, onOpenTool, results, recent, favorites }: HeroProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const suggestions = useMemo(() => results.slice(0, 6), [results])
  const showList = focused && query.trim().length > 0
  const recentTools = recent.map((id) => getTool(id)).filter((tool): tool is Tool => Boolean(tool))
  const favoriteTools = favorites.map((id) => getTool(id)).filter((tool): tool is Tool => Boolean(tool))

  return (
    <section id="top" className="relative mx-auto w-full max-w-4xl px-4 pb-1 pt-6 text-center sm:px-6 sm:pt-8">
      <div className="animate-fade-up">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-xl">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-300 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime-300" />
          </span>
          {toolCount} PDF tools live · 100% free · no upload
        </span>

        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl">
          Every PDF Tool You Need.
          <br />
          <span className="text-gradient">Free, Instant &amp; Private.</span>
        </h1>

        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Merge, split, organize, compress, unlock, sign and convert PDFs to and from images
          and text. No sign-up. No waiting.
        </p>
      </div>

      <div className="relative z-20 mx-auto mt-5 max-w-2xl animate-fade-up [animation-delay:80ms]">
        <div className="pointer-events-none absolute -inset-1 rounded-[2rem] bg-gradient-to-r from-cyan-500/30 via-blue-500/25 to-lime-400/25 opacity-80 blur-xl" />
        <div className="glass relative flex items-center gap-3 rounded-3xl p-2 inner-highlight transition focus-within:border-cyan-400/40">
          <Zap className="ml-3 h-5 w-5 shrink-0 text-cyan-300" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => window.setTimeout(() => setFocused(false), 120)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && suggestions[0]) {
                event.preventDefault()
                onOpenTool(suggestions[0].id)
                inputRef.current?.blur()
              }
              if (event.key === 'Escape') {
                onQueryChange('')
                inputRef.current?.blur()
              }
            }}
            placeholder="Search a tool — try “word”, “unlock” or “compress”"
            aria-label="Search all tools"
            className="w-full bg-transparent py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none sm:text-base"
          />
          <span className="mr-2 hidden shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.06] px-2 py-1 text-[10px] text-slate-400 sm:flex">
            <Search className="h-3 w-3" /> {shortcut}
          </span>
        </div>

        {showList && (
          <div className="animate-pop absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-panel/95 p-2 text-left shadow-2xl backdrop-blur-2xl">
            {suggestions.length ? (
              suggestions.map((tool) => {
                const category = getCategory(tool.category)
                const accent = accentStyles[category.accent]
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => onOpenTool(tool.id)}
                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-white/[0.07]"
                  >
                    <span
                      className={cn(
                        'grid h-8 w-8 shrink-0 place-items-center rounded-lg border',
                        accent.icon,
                      )}
                    >
                      <tool.icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-slate-100">{tool.name}</span>
                      <span className="block truncate text-[11px] text-slate-500">{tool.short}</span>
                    </span>
                    <span className={cn('shrink-0 text-[10px] uppercase tracking-wider', accent.badge.split(' ').pop())}>
                      {category.label}
                    </span>
                  </button>
                )
              })
            ) : (
              <p className="px-3 py-3 text-sm text-slate-400">
                No tool matches “{query}”. Try merge, convert or unlock.
              </p>
            )}
            {suggestions.length > 0 && (
              <p className="mt-1 flex items-center gap-1.5 border-t border-white/5 px-3 pt-2 text-[10px] text-slate-500">
                <CornerDownLeft className="h-3 w-3" /> Press Enter to open the first result
              </p>
            )}
          </div>
        )}
      </div>

      {favoriteTools.length > 0 && (
        <div className="mask-fade-x mx-auto mt-3 flex max-w-2xl items-center gap-2 animate-fade-up overflow-x-auto no-scrollbar [animation-delay:100ms]">
          <span className="flex shrink-0 items-center gap-1.5 pr-1 text-[10px] font-semibold uppercase tracking-widest text-amber-200/80">
            <Star className="h-3 w-3" fill="currentColor" /> Favorites
          </span>
          {favoriteTools.map((tool) => {
            const accent = accentStyles[getCategory(tool.category).accent]
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenTool(tool.id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-400/[0.07] py-1 pl-1 pr-2.5 text-[11px] font-medium text-amber-100 transition hover:border-amber-300/50 hover:bg-amber-400/15"
              >
                <span className={cn('grid h-5 w-5 place-items-center rounded-full border', accent.icon)}>
                  <tool.icon className="h-3 w-3" />
                </span>
                {tool.name}
              </button>
            )
          })}
        </div>
      )}

      {recentTools.length > 0 && (
        <div className="mask-fade-x mx-auto mt-3 flex max-w-2xl items-center gap-2 animate-fade-up overflow-x-auto no-scrollbar [animation-delay:120ms]">
          <span className="flex shrink-0 items-center gap-1.5 pr-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            <History className="h-3 w-3" /> Recent
          </span>
          {recentTools.map((tool) => {
            const accent = accentStyles[getCategory(tool.category).accent]
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenTool(tool.id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-2.5 text-[11px] font-medium text-slate-300 transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
              >
                <span className={cn('grid h-5 w-5 place-items-center rounded-full border', accent.icon)}>
                  <tool.icon className="h-3 w-3" />
                </span>
                {tool.name}
              </button>
            )
          })}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 animate-fade-up [animation-delay:160ms]">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">Popular</span>
        {popularTools.slice(0, isMac ? 4 : 5).map((tool) => (
          <button
            key={tool.id}
            type="button"
            onClick={() => onOpenTool(tool.id)}
            className="chip !py-1.5 hover:border-cyan-400/40 hover:text-cyan-100"
          >
            <tool.icon className="h-3.5 w-3.5" />
            {tool.name}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          {site.privacyBadge}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <WifiOff className="h-3.5 w-3.5 text-lime-300" />
          Works offline after load
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-violet-300" />
          No file size limit
        </span>
      </div>
    </section>
  )
}
