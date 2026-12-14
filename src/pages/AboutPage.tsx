import {
  ArrowRight,
  Cpu,
  Github,
  HeartHandshake,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import Avatar from '../components/Avatar'
import { creator, story } from '../config/team'
import { site, toolCount } from '../config/site'
import { cn } from '../lib/utils'

const pillars = [
  {
    title: '100% On-Device Privacy',
    body: 'Every file is read in your own browser memory. Nothing is uploaded, stored or seen by a server. Close the tab and the file is gone.',
    icon: ShieldCheck,
    tint: 'text-emerald-200 border-emerald-400/25 bg-emerald-400/10',
  },
  {
    title: 'Zero Cost, No Paywalls',
    body: 'No account, no trial, no watermark on your work. Every tool is free for personal and commercial use, and stays that way.',
    icon: HeartHandshake,
    tint: 'text-cyan-200 border-cyan-400/25 bg-cyan-400/10',
  },
  {
    title: 'Built for Speed',
    body: 'No upload and no queue. A large contract is processed as fast as your own computer allows, even on a slow connection.',
    icon: Zap,
    tint: 'text-violet-200 border-violet-400/25 bg-violet-400/10',
  },
]

const stack = [
  { name: 'pdf-lib', note: 'Page edits and new PDF files' },
  { name: 'PDF.js', note: 'Rendering, text and unlocking' },
  { name: 'React', note: 'The interface you are using' },
  { name: 'TypeScript', note: 'Fewer broken files, fewer errors' },
]

export default function AboutPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const links = [
    {
      key: 'github',
      href: creator.links.github ?? '',
      label: 'GitHub',
      Icon: Github,
      external: true,
    },
    {
      key: 'phone',
      href: creator.phoneHref ?? '',
      label: creator.phone ?? 'Phone',
      Icon: Phone,
      external: false,
    },
    {
      key: 'email',
      href: creator.links.email ? `mailto:${creator.links.email}` : '',
      label: 'Email',
      Icon: Mail,
      external: false,
    },
  ].filter((link) => link.href.length > 0)

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      {/* Hero */}
      <section className="animate-fade-up text-center">
        <p className="section-eyebrow">About {site.name}</p>
        <h1 className="mx-auto mt-3 max-w-3xl font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
          Desktop-grade PDF tools.{' '}
          <span className="text-gradient">No upload. No paywall.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          A focused set of {toolCount} PDF tools, built and maintained by one independent developer.
          Everything runs inside your own browser, so your file never leaves the room.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => onNavigate('/')} className="btn-primary !px-6">
            Explore {toolCount} tools
            <ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => onNavigate('/contact')} className="btn-secondary !px-6">
            Contact me
          </button>
        </div>

        <dl className="mx-auto mt-9 grid max-w-2xl grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            [String(toolCount), 'PDF tools'],
            ['0', 'Files uploaded'],
            ['$0', 'Cost, always'],
            ['100%', 'In your browser'],
          ].map(([value, label]) => (
            <div key={label} className="glass rounded-2xl px-3 py-3">
              <dt className="text-[10px] uppercase tracking-wider text-slate-500">{label}</dt>
              <dd className="mt-1 font-display text-lg font-semibold text-white">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Creator spotlight */}
      <section className="mt-14">
        <h2 className="font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Meet the creator
        </h2>
        <article className="glass relative mt-5 overflow-hidden rounded-3xl p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start">
            <Avatar
              src={creator.avatar}
              name={creator.name}
              monogram={creator.monogram}
              className="h-24 w-24 rounded-3xl ring-1 ring-white/10 sm:h-28 sm:w-28"
              textClassName="text-2xl"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-semibold text-white">{creator.name}</h3>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-100">
                  {creator.role}
                </span>
              </div>
              <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <MapPin className="h-3 w-3" />
                {creator.location}
              </p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300">{creator.bio}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                {links.map(({ key, href, label, Icon, external }) => (
                  <a
                    key={key}
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noreferrer noopener' : undefined}
                    className="chip !px-3 !py-1.5 !text-[11px]"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="chip !px-3 !py-1.5 !text-[11px]"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Contact page
                </button>
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* Why */}
      <section className="mt-14">
        <h2 className="font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Why I built {site.name}
        </h2>
        <div className="glass mt-5 space-y-3 rounded-3xl p-6 sm:p-8">
          {story.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-relaxed text-slate-300">
              {paragraph}
            </p>
          ))}
          <p className="pt-2 font-display text-sm font-semibold text-white">
            — {creator.name}, {creator.location}
          </p>
        </div>
      </section>

      {/* Pillars */}
      <section className="mt-14">
        <h2 className="font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Three rules I do not break
        </h2>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {pillars.map((pillar) => (
            <article key={pillar.title} className="glass rounded-3xl p-5">
              <span className={cn('grid h-11 w-11 place-items-center rounded-2xl border', pillar.tint)}>
                <pillar.icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <h3 className="mt-4 font-display text-base font-semibold text-white">{pillar.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{pillar.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Under the hood */}
      <section className="mt-14">
        <div className="glass rounded-3xl p-6">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cyan-300" />
            <h2 className="font-display text-lg font-semibold text-white">Under the hood</h2>
          </div>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-400">
            The same open tools that power desktop readers, shipped to your browser. No plugin, no
            install, no server round trip.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {stack.map((item) => (
              <li
                key={item.name}
                className="glass rounded-2xl px-3 py-2 text-xs text-slate-200"
                title={item.note}
              >
                <span className="font-semibold text-white">{item.name}</span>
                <span className="ml-2 text-[11px] text-slate-500">{item.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="mt-10 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate('/faq')}
          className="glass glass-hover flex items-center justify-between rounded-3xl px-5 py-4 text-left"
        >
          <span>
            <span className="flex items-center gap-2 font-display text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-violet-300" /> Common questions
            </span>
            <span className="mt-1 block text-[11px] text-slate-400">
              Privacy, limits and how the tools work.
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/contact')}
          className="glass glass-hover flex items-center justify-between rounded-3xl px-5 py-4 text-left"
        >
          <span>
            <span className="flex items-center gap-2 font-display text-sm font-semibold text-white">
              <Mail className="h-4 w-4 text-cyan-300" /> Talk to me
            </span>
            <span className="mt-1 block text-[11px] text-slate-400">
              Report a bug or ask for a new tool.
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
        </button>
      </section>
    </div>
  )
}
