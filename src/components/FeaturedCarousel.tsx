import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { featuredTools, getCategory, type ToolId } from '../config/site'
import { cn } from '../lib/utils'
import { accentStyles } from './ToolCard'

type FeaturedCarouselProps = {
  onOpenTool: (id: ToolId) => void
}

export default function FeaturedCarousel({ onOpenTool }: FeaturedCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const [edges, setEdges] = useState({ start: true, end: false })

  const updateEdges = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    setEdges({
      start: track.scrollLeft <= 8,
      end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 8,
    })
  }, [])

  const cardStep = useCallback(() => {
    const track = trackRef.current
    if (!track) return 0
    const card = track.querySelector<HTMLElement>('[data-carousel-card]')
    return card ? card.offsetWidth + 16 : Math.round(track.clientWidth * 0.8)
  }, [])

  const move = useCallback(
    (direction: 1 | -1) => {
      const track = trackRef.current
      if (!track) return
      if (direction === 1 && track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) {
        track.scrollTo({ left: 0, behavior: 'smooth' })
        return
      }
      if (direction === -1 && track.scrollLeft <= 8) {
        track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' })
        return
      }
      track.scrollBy({ left: direction * cardStep(), behavior: 'smooth' })
    },
    [cardStep],
  )

  // Gentle auto-scroll. It stops on hover, focus and touch.
  useEffect(() => {
    if (paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => move(1), 3800)
    return () => window.clearInterval(timer)
  }, [paused, move])

  return (
    <section
      aria-labelledby="featured-heading"
      className="relative mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onPointerDown={() => setPaused(true)}
      onPointerUp={() => setPaused(false)}
    >
      <div className="mb-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="section-eyebrow">Start here</p>
          <h2
            id="featured-heading"
            className="mt-1 flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-white sm:text-xl"
          >
            <Sparkles className="h-4 w-4 text-cyan-300" />
            Popular &amp; Essential Tools
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => move(-1)}
            disabled={edges.start}
            aria-label="Show previous tools"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-slate-200 backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.1] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            disabled={edges.end}
            aria-label="Show next tools"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-slate-200 backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.1] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={updateEdges}
        className="no-scrollbar mask-fade-x -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-2 sm:-mx-1 sm:px-1"
      >
        {featuredTools.map((tool) => {
          const category = getCategory(tool.category)
          const accent = accentStyles[category.accent]
          return (
            <button
              key={tool.id}
              type="button"
              data-carousel-card
              onClick={() => onOpenTool(tool.id)}
              aria-label={`Open ${tool.name}`}
              className="group relative w-[260px] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 text-left shadow-2xl backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.07] sm:w-[280px]"
            >
              <span
                className={cn(
                  'pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b to-transparent opacity-70 transition duration-500 group-hover:opacity-100',
                  accent.glow,
                )}
              />
              <span
                className={cn(
                  'pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent to-transparent',
                  accent.line,
                )}
              />

              <span className="relative flex items-start justify-between gap-2">
                <span
                  className={cn(
                    'grid h-11 w-11 place-items-center rounded-xl border transition duration-300 group-hover:scale-105',
                    accent.icon,
                  )}
                >
                  <tool.icon className="h-5 w-5" strokeWidth={1.9} />
                </span>
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
                    accent.badge,
                  )}
                >
                  {category.label}
                </span>
              </span>

              <span className="relative mt-3 block font-display text-sm font-semibold tracking-tight text-white">
                {tool.name}
              </span>
              <span className="relative mt-1 block truncate text-xs text-slate-400">{tool.short}</span>

              <span className="relative mt-3 flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-500">Works offline</span>
                <span className="inline-flex translate-y-1 items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-obsidian opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  Launch <ArrowRight className="h-3 w-3" />
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
