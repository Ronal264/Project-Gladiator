import { useEffect, useState } from 'react'
import { Mail, Phone, ShieldCheck, X } from 'lucide-react'
import { categories, getCategory, site, toolsByCategory, type ToolId } from '../config/site'
import { contact } from '../config/team'
import Logo from './Logo'

type LegalKey = 'privacy' | 'terms'

const legalContent: Record<LegalKey, { title: string; body: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      `${site.name} is built so your documents stay yours. Every file you open is read in your browser memory. No file, page, image or password is sent to a server, stored, or shared.`,
      'You do not need an account to use the tools. Closing the tab removes every file from memory.',
      'In your browser we keep a short list of your recent tools and favorites. Without sign-in, this list stays on your device and you can clear it from your browser settings at any time.',
      'Sign-in with Google is optional. When you sign in, we store your name, email address, profile picture, favorite tools and recent tool list in our secure database so they appear on every device you use. We never store your documents or the contents of your files.',
      'You can ask us to delete your account and stored data at any time by writing to the address in the footer.',
      'If advertising is switched on for this site, the ad network may set its own cookies. You can block them with your browser or an ad blocker, and the tools still work.',
      'Questions about your data? Write to us at the address in the footer.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    body: [
      `You may use ${site.name} for personal and commercial work at no cost.`,
      'You keep all rights to the files you open. We claim no ownership of your content, and we never receive it.',
      'You agree to use the tools only on documents you have the right to change. Do not use the site to remove protection from files you do not own.',
      'The tools are given as they are. A PDF can be damaged or unusual, so keep a copy of your original file and check the result before you send it on.',
      'We may add, change or remove a tool at any time. No account or paid plan is needed, so nothing is owed to you if a tool is removed.',
      'These terms are governed by the law where the site owner lives.',
    ],
  },
}

function LegalModal({ open, onClose }: { open: LegalKey | null; onClose: () => void }) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null
  const content = legalContent[open]

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-obsidian/80 px-4 py-10 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
      onClick={onClose}
    >
      <div
        className="animate-pop relative w-full max-w-lg rounded-3xl border border-white/10 bg-panel/95 p-6 shadow-2xl backdrop-blur-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="font-display text-xl font-semibold tracking-tight text-white">{content.title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary !rounded-full !p-2"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-3 text-xs leading-relaxed text-slate-400">
          {content.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="mt-5 border-t border-white/5 pt-4 text-[11px] text-slate-600">
          Last updated 13 December 2026
        </p>
      </div>
    </div>
  )
}

type FooterProps = {
  onOpenTool: (id: ToolId) => void
  onNavigate: (path: string) => void
}

export default function Footer({ onOpenTool, onNavigate }: FooterProps) {
  const [legal, setLegal] = useState<LegalKey | null>(null)

  return (
    <footer className="border-t border-white/5 bg-black/20">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            {site.name} is a free PDF tool set that runs entirely in your browser. No account
            needed, no uploads, no file size tricks.
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-2.5 py-1 text-[11px] font-medium text-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            {site.privacyBadge}
          </p>
          <p className="mt-3 space-y-1.5 text-xs text-slate-400">
            <a
              href={`mailto:${contact.supportEmail}`}
              className="flex items-center gap-1.5 transition hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" />
              {contact.supportEmail}
            </a>
            <a href={contact.phoneHref} className="flex items-center gap-1.5 transition hover:text-white">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              {contact.phoneDisplay}
            </a>
          </p>
        </div>

        <div className="flex flex-wrap gap-x-10 gap-y-6 text-xs">
          {categories.slice(0, 4).map((category) => (
            <div key={category.id}>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                {getCategory(category.id).label}
              </p>
              <ul className="space-y-1.5 text-slate-400">
                {toolsByCategory(category.id)
                  .slice(0, 4)
                  .map((tool) => (
                    <li key={tool.id}>
                      <button
                        type="button"
                        onClick={() => onOpenTool(tool.id)}
                        className="text-left transition hover:text-white"
                      >
                        {tool.name}
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Site</p>
            <ul className="space-y-1.5 text-slate-400">
              {[
                { path: '/about', label: 'About' },
                { path: '/faq', label: 'FAQ' },
                { path: '/contact', label: 'Contact' },
              ].map((link) => (
                <li key={link.path}>
                  <a
                    href={link.path}
                    onClick={(event) => {
                      event.preventDefault()
                      onNavigate(link.path)
                    }}
                    className="transition hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => setLegal('privacy')} className="transition hover:text-white">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setLegal('terms')} className="transition hover:text-white">
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Status</p>
            <ul className="space-y-1.5 text-slate-400">
              <li>{toolsByCategory('organize').length} organize tools</li>
              <li>All processing local</li>
              <li>Google sign-in available</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 px-4 py-5 text-center text-[11px] text-slate-600 sm:px-6">
        © 2026 {site.name}. All rights reserved.
      </div>

      <LegalModal open={legal} onClose={() => setLegal(null)} />
    </footer>
  )
}
