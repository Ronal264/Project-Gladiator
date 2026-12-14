import type { ReactNode } from 'react'
import { ArrowLeft, Lock, X } from 'lucide-react'
import { getCategory, site, type Tool } from '../config/site'
import AdSlot from './AdSlot'
import AmbientBackground from './AmbientBackground'
import HowTo from './HowTo'
import Logo from './Logo'
import { accentStyles } from './ToolCard'
import { cn } from '../lib/utils'

type WorkspaceProps = {
  tool: Tool
  onClose: () => void
  children: ReactNode
}

export default function Workspace({ tool, onClose, children }: WorkspaceProps) {
  const category = getCategory(tool.category)
  const accent = accentStyles[category.accent]

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-obsidian/92 backdrop-blur-2xl"
      role="dialog"
      aria-modal="true"
      aria-label={`${tool.name} workspace`}
    >
      <AmbientBackground />
      <div className="animate-pop relative mx-auto w-full max-w-3xl px-4 pb-20 pt-5 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <button type="button" onClick={onClose} className="btn-ghost !px-3 text-xs sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            All tools
          </button>
          <Logo className="hidden sm:flex" compact />
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] text-slate-500 sm:flex">
              <kbd className="font-sans">Esc</kbd> to close
            </span>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary !rounded-full !p-2.5"
              aria-label="Close workspace"
              title="Close (Esc)"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <header className="animate-fade-up rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl sm:p-6">
          <div className="flex items-center gap-4">
            <span
              className={cn(
                'grid h-14 w-14 shrink-0 place-items-center rounded-2xl border shadow-glow',
                accent.icon,
              )}
            >
              <tool.icon className="h-6 w-6" strokeWidth={1.8} />
            </span>
            <div>
              <p className={cn('text-[11px] font-semibold uppercase tracking-[0.2em]', accent.badge.split(' ').pop())}>
                {category.label}
              </p>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {tool.name}
              </h1>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300">{tool.description}</p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1.5 text-[11px] font-medium text-emerald-200">
            <Lock className="h-3.5 w-3.5" />
            {site.trustBadge}
          </div>
        </header>

        <div className="mt-6">{children}</div>

        <AdSlot position={`${tool.id}-workspace-bottom`} className="mt-8" />

        <HowTo tool={tool} />

        <p className="mt-8 text-center text-[11px] leading-relaxed text-slate-600">
          {site.name} runs every tool on your own device. Close this window at any time — nothing was
          sent anywhere.
        </p>
      </div>
    </div>
  )
}
