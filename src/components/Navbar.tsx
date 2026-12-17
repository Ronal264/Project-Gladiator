import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Layers, Loader2, LogOut } from 'lucide-react'
import { categories, getCategory, site, tools, type CategoryId } from '../config/site'
import { useAuth } from '../hooks/useAuth'
import { accentStyles } from './ToolCard'
import { cn } from '../lib/utils'
import Logo from './Logo'

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.87c2.26-2.09 3.58-5.17 3.58-8.81Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.95-2.92l-3.87-3c-1.08.72-2.45 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.26v3.1A12 12 0 0 0 12 24Z"
      />
      <path fill="#FBBC05" d="M5.25 14.26a7.2 7.2 0 0 1 0-4.52v-3.1H1.26a12 12 0 0 0 0 10.72l3.99-3.1Z" />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.64l3.99 3.1C6.2 6.89 8.86 4.77 12 4.77Z"
      />
    </svg>
  )
}

function UserMenu() {
  const { user, busy, error, signIn, signOut, configured } = useAuth()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  if (!user) {
    return (
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={signIn}
          disabled={busy}
          className="btn-secondary !gap-2 whitespace-nowrap !px-3 !py-2 text-xs sm:!px-3.5 sm:text-sm"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon className="h-4 w-4 shrink-0" />}
          <span className="whitespace-nowrap">
            Continue with Google
          </span>
        </button>
        {error && <span className="max-w-[16rem] text-right text-[11px] text-rose-300">{error}</span>}
        {!configured && (
          <span className="hidden text-[10px] uppercase tracking-widest text-slate-500 sm:block">Demo mode</span>
        )}
      </div>
    )
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] py-1.5 pl-1.5 pr-3 text-sm text-slate-100 transition hover:border-white/20 hover:bg-white/[0.1]"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {user.photoURL ? (
          <img src={user.photoURL} alt="" className="h-7 w-7 rounded-full object-cover" />
        ) : (
          <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-lime-300 text-xs font-bold text-obsidian">
            {user.name.charAt(0).toUpperCase()}
          </span>
        )}
        <span className="hidden max-w-[8rem] truncate sm:inline">{user.name}</span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-pop absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-white/10 bg-panel/95 p-2 shadow-2xl backdrop-blur-2xl"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-slate-400">{user.email ?? 'Signed in'}</p>
          </div>
          <div className="mx-1 my-1 rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-3 py-2 text-[11px] text-cyan-100">
            {user.demo
              ? 'Demo account. Add Firebase keys in .env to enable real Google sign-in.'
              : 'Signed in and ready. Every tool still runs on your device.'}
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              void signOut()
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
            role="menuitem"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}

type NavbarProps = {
  category: 'all' | CategoryId
  onCategoryChange: (category: 'all' | CategoryId) => void
  onNavigate: (path: string) => void
}

const sitePages = [
  { path: '/about', label: 'About' },
  { path: '/faq', label: 'FAQ' },
  { path: '/contact', label: 'Contact' },
]

export default function Navbar({ category, onCategoryChange, onNavigate }: NavbarProps) {
  const base = import.meta.env.BASE_URL
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-obsidian/80 backdrop-blur-2xl">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <a href={base} className="shrink-0" aria-label={`${site.name} home`}>
          <Logo />
        </a>

        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Site pages">
          <a
            href={base}
            onClick={(event) => {
              event.preventDefault()
              onNavigate('/')
            }}
            className="chip whitespace-nowrap shrink-0 !border-transparent !bg-transparent hover:!bg-white/[0.06]"
          >
            All {tools.length} tools
          </a>
          {sitePages.map((page) => (
            <a
              key={page.path}
              href={`${base}${page.path.replace(/^\//, '')}`}
              onClick={(event) => {
                event.preventDefault()
                onNavigate(page.path)
              }}
              className="chip whitespace-nowrap shrink-0 !border-transparent !bg-transparent hover:!bg-white/[0.06]"
            >
              {page.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <UserMenu />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-6xl items-center gap-1.5 overflow-x-auto px-4 pb-3 no-scrollbar sm:px-6">
        <button
          type="button"
          onClick={() => onCategoryChange('all')}
          className={cn('chip whitespace-nowrap shrink-0', category === 'all' && 'chip-active')}
        >
          <Layers className="h-3.5 w-3.5" />
          All
          <span className="text-[10px] opacity-60">{tools.length}</span>
        </button>
        {categories.map((item) => {
          const count = tools.filter((tool) => tool.category === item.id).length
          const accent = accentStyles[item.accent]
          const active = category === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onCategoryChange(item.id)}
              className={cn(
                'chip whitespace-nowrap shrink-0',
                active && accent.chip,
                active && 'text-white',
              )}
            >
              <span className={cn('h-1.5 w-1.5 rounded-full', accent.dot)} />
              {getCategory(item.id).label}
              <span className="text-[10px] opacity-60">{count}</span>
            </button>
          )
        })}
        <span className="mx-1 h-4 w-px shrink-0 bg-white/10 md:hidden" />
        <div className="flex items-center gap-1.5 md:hidden">
          {sitePages.map((page) => (
            <a
              key={page.path}
              href={`${base}${page.path.replace(/^\//, '')}`}
              onClick={(event) => {
                event.preventDefault()
                onNavigate(page.path)
              }}
              className="chip whitespace-nowrap shrink-0"
            >
              {page.label}
            </a>
          ))}
        </div>
        <span className="ml-auto hidden shrink-0 items-center gap-1.5 pl-3 text-[11px] text-slate-500 lg:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-lime-300 shadow-[0_0_8px_rgba(190,242,100,0.9)]" />
          All tools run locally
        </span>
      </div>
    </header>
  )
}
