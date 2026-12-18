import { useMemo, useState } from 'react'
import { ArrowRight, ChevronDown, MessageSquare, Search, X } from 'lucide-react'
import { cn } from '../lib/utils'
import { site, toolCount } from '../config/site'

type FaqCategory = 'Privacy & Security' | 'Tools & File Limits' | 'Accounts & Pricing'

type FaqItem = { q: string; a: string; category: FaqCategory }

const faqs: FaqItem[] = [
  {
    q: 'Are my PDF files ever uploaded to a server?',
    category: 'Privacy & Security',
    a: 'No. Every file is read and changed in your own browser memory. There is no upload step, no file storage and no copy on a server.',
  },
  {
    q: 'How does PDFGrid keep my documents 100% private?',
    category: 'Privacy & Security',
    a: `The tools run inside your browser, so your documents never leave your device. Without an account, ${site.name} only keeps your recent tools in your own browser. If you sign in with Google, we also save your name, email, favorites and recent tool list to sync them across your devices. Your documents are never sent, stored or shared.`,
  },
  {
    q: 'Is PDFGrid completely free, and are there file size limits?',
    category: 'Tools & File Limits',
    a: `All ${toolCount} tools are free, with no account and no watermark on your output. There is no fixed file size limit, but very large files are limited by your device memory. A 200 MB file on a phone with 4 GB of RAM may fail, where a laptop handles it easily.`,
  },
  {
    q: 'How do I open or unlock a password-protected PDF?',
    category: 'Tools & File Limits',
    a: 'Drop the file into any tool. If it needs a password, a password box appears in the same window. Type the password, click "Unlock PDF", and the tool continues with the unlocked copy. A wrong password shows a message and keeps your file, so you can try again. Only use this on files you own or have permission to open.',
  },
  {
    q: 'Do I need to create an account to use the tools?',
    category: 'Accounts & Pricing',
    a: 'No. Every tool works as soon as the page loads. Google sign-in is optional. It saves your favorite tools and recent history to your account so they follow you to other devices.',
  },
  {
    q: 'What are the benefits of signing in with Google?',
    category: 'Accounts & Pricing',
    a: 'Sign in with Google to mark favorite tools with a star and keep your recent history across your devices. Sign-in never gives access to your files, and every tool still runs on your own device. You can sign out at any time.',
  },
  {
    q: 'Why did a very large PDF take longer on my phone?',
    category: 'Tools & File Limits',
    a: 'The work runs on your own device, so the speed comes from your device. A phone has less memory and a slower processor than a laptop. Tools that draw pages as pictures, such as Compress and PDF to Images, need the most memory. Close other tabs before a big job.',
  },
  {
    q: 'Which browsers work best with PDFGrid?',
    category: 'Tools & File Limits',
    a: 'Use a current Chrome, Edge, Firefox or Safari. The tools need WebAssembly and modern JavaScript, so a browser older than about two years may fail. On iPhone and iPad, Safari 16 or newer works best.',
  },
  {
    q: 'Can I use PDFGrid offline once the page loads?',
    category: 'Privacy & Security',
    a: 'Yes, the tools keep working after the page loads, because the file work needs no network. A full offline reload needs a service worker, so keep the tab open if you plan to work without a connection.',
  },
  {
    q: 'How can I report a bug or request a new PDF tool?',
    category: 'Tools & File Limits',
    a: 'Use the Contact page. Tell us the tool, your browser and what happened. If you can, say how many pages the file had. You can also send the message straight to our support address.',
  },
  {
    q: 'Does PDFGrid change the quality of my file?',
    category: 'Tools & File Limits',
    a: 'Tools that only move or copy pages keep the original quality. Compress and Redact rebuild pages as pictures, so the text is no longer selectable. Each tool says this before you run it.',
  },
  {
    q: 'What happens to my file when I close the tab?',
    category: 'Privacy & Security',
    a: 'It is removed with the page memory. Nothing is saved to disk by us and nothing is queued for later. Download your result before you close the tab.',
  },
]

const filters = ['All', 'Privacy & Security', 'Tools & File Limits', 'Accounts & Pricing'] as const
type Filter = (typeof filters)[number]

export default function FaqPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('All')
  const [open, setOpen] = useState<string | null>(faqs[0].q)

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return faqs.filter((item) => {
      if (filter !== 'All' && item.category !== filter) return false
      if (!needle) return true
      return `${item.q} ${item.a}`.toLowerCase().includes(needle)
    })
  }, [query, filter])

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <header className="animate-fade-up text-center">
        <p className="section-eyebrow">Help centre</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Frequently asked questions
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
          Short answers about privacy, limits and how the tools work. Type a word to find one fast.
        </p>
      </header>

      <div className="mt-7 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the questions…"
            aria-label="Search the questions"
            className="field !py-3 !pl-11 !pr-11"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Clear the search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setFilter(option)
                const list = option === 'All' ? faqs : faqs.filter((item) => item.category === option)
                setOpen(list[0]?.q ?? null)
              }}
              aria-pressed={filter === option}
              className={cn('chip whitespace-nowrap', filter === option && 'chip-active')}
            >
              {option}
              <span className="text-[10px] opacity-60">
                {option === 'All'
                  ? faqs.length
                  : faqs.filter((item) => item.category === option).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <section className="mt-5 space-y-2" aria-live="polite">
        {visible.length === 0 && (
          <div className="glass rounded-3xl px-5 py-10 text-center">
            <p className="text-sm font-semibold text-white">No answer matches that word</p>
            <p className="mt-1 text-xs text-slate-400">
              Try a shorter word, or send us the question directly.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setFilter('All')
              }}
              className="btn-secondary mt-4"
            >
              Show every question
            </button>
          </div>
        )}

        {visible.map((item) => {
          const isOpen = open === item.q
          return (
            <article key={item.q} className="glass overflow-hidden rounded-2xl">
              <h2>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : item.q)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold leading-relaxed text-white">
                      {item.q}
                    </span>
                    <span className="mt-1 block text-[10px] uppercase tracking-wider text-slate-500">
                      {item.category}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      'mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition duration-300',
                      isOpen && 'rotate-180 text-cyan-300',
                    )}
                  />
                </button>
              </h2>
              <div
                className={cn(
                  'grid transition-all duration-300 ease-out',
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                )}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 text-xs leading-relaxed text-slate-400">{item.a}</p>
                </div>
              </div>
            </article>
          )
        })}
      </section>

      <section className="glass mt-8 flex flex-col items-center gap-3 rounded-3xl px-5 py-7 text-center">
        <span className="grid h-11 w-11 place-items-center rounded-2xl border border-violet-400/25 bg-violet-400/10 text-violet-200">
          <MessageSquare className="h-5 w-5" />
        </span>
        <p className="font-display text-base font-semibold text-white">
          Still have a question? Send us a direct message
        </p>
        <p className="max-w-md text-[11px] leading-relaxed text-slate-400">
          We read every message and reply within 24 hours.
        </p>
        <button type="button" onClick={() => onNavigate('/contact')} className="btn-primary mt-1 !px-6">
          Go to Contact
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  )
}
