import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Tool } from '../config/site'
import { cn } from '../lib/utils'

export default function HowTo({ tool }: { tool: Tool }) {
  const [open, setOpen] = useState<'steps' | 'faq' | null>('steps')

  const rows = [
    {
      id: 'steps' as const,
      title: `How to use ${tool.name}`,
      content: (
        <ol className="space-y-3">
          {tool.howTo.map((step, index) => (
            <li key={step} className="flex gap-3 text-sm leading-relaxed text-slate-400">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-cyan-400/30 bg-cyan-400/10 text-[10px] font-bold text-cyan-200">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      ),
    },
    {
      id: 'faq' as const,
      title: 'Questions',
      content: (
        <dl className="space-y-4">
          {tool.faq.map((item) => (
            <div key={item.q}>
              <dt className="text-sm font-semibold text-slate-200">{item.q}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-400">{item.a}</dd>
            </div>
          ))}
        </dl>
      ),
    },
  ]

  return (
    <section className="mt-6 space-y-3">
      {rows.map((row) => {
        const isOpen = open === row.id
        return (
          <div key={row.id} className="glass overflow-hidden rounded-2xl">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : row.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="text-sm font-semibold text-white">{row.title}</span>
              <ChevronDown
                className={cn('h-4 w-4 shrink-0 text-slate-400 transition duration-300', isOpen && 'rotate-180')}
              />
            </button>
            <div
              className={cn(
                'grid transition-all duration-300 ease-out',
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="overflow-hidden">
                <div className="px-5 pb-5">{row.content}</div>
              </div>
            </div>
          </div>
        )
      })}
    </section>
  )
}
