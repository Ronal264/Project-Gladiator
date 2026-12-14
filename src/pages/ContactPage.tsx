import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react'
import Notice from '../components/Notice'
import { contact } from '../config/team'
import { site } from '../config/site'
import { cn } from '../lib/utils'

type Status = 'idle' | 'sending' | 'sent' | 'mailto'
type CopiedField = 'email' | 'phone' | null

const tips = [
  'Name the tool, for example Merge PDF or Compress PDF.',
  'Say which browser you use, such as Chrome 131 or Safari 17.',
  'Give the page count and rough file size of the PDF.',
  'Do not send the document itself. We cannot open it for you.',
]

export default function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState<string>(contact.subjectOptions[0])
  const [message, setMessage] = useState('')
  const [botcheck, setBotcheck] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<CopiedField>(null)
  const copiedTimer = useRef<number | null>(null)

  useEffect(() => () => {
    if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current)
  }, [])

  const copyValue = async (value: string, field: Exclude<CopiedField, null>) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(field)
      if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current)
      copiedTimer.current = window.setTimeout(() => setCopied(null), 2000)
    } catch {
      setError('Your browser blocked the copy. Select the text and copy it by hand.')
    }
  }

  const mailtoHref = () => {
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`
    return `mailto:${contact.supportEmail}?subject=${encodeURIComponent(
      `[${site.name}] ${subject}`,
    )}&body=${encodeURIComponent(body)}`
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Fill in your name, your email and the message.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('That email address looks incomplete. Check it and try again.')
      return
    }
    // A real person never fills the hidden field.
    if (botcheck) {
      setStatus('sent')
      return
    }

    if (!contact.web3formsKey) {
      window.location.href = mailtoHref()
      setStatus('mailto')
      return
    }

    setStatus('sending')
    try {
      const data = new FormData()
      data.append('access_key', contact.web3formsKey)
      data.append('name', name.trim())
      data.append('email', email.trim())
      data.append('subject', `[${site.name}] ${subject}`)
      data.append('message', message.trim())
      data.append('botcheck', '')

      const response = await fetch(contact.web3formsEndpoint, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      })
      const result = (await response.json()) as { success?: boolean; message?: string }
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'The message could not be sent.')
      }
      setStatus('sent')
    } catch (caught) {
      setStatus('idle')
      setError(
        caught instanceof Error
          ? `${caught.message} You can still send it by email to ${contact.supportEmail}.`
          : `The message could not be sent. Please email ${contact.supportEmail}.`,
      )
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <header className="animate-fade-up text-center">
        <p className="section-eyebrow">Contact</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Talk to the people who build it
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
          A bug, a new tool idea, or a partnership. It all comes to the same inbox, and a person
          reads it.
        </p>
      </header>

      <div className="mt-8 grid gap-4 lg:grid-cols-5">
        {/* Direct info */}
        <div className="space-y-3 lg:col-span-2">
          <section className="glass rounded-3xl p-5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Direct contact info
            </p>
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Email
            </p>
            <a
              href={`mailto:${contact.supportEmail}?subject=${encodeURIComponent(`[${site.name}] Question`)}`}
              className="mt-1 block break-all font-display text-base font-semibold text-white transition hover:text-cyan-200"
            >
              {contact.supportEmail}
            </a>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void copyValue(contact.supportEmail, 'email')}
                className={cn('btn-secondary !px-3 !py-1.5 text-xs', copied === 'email' && '!border-emerald-400/40')}
                aria-live="polite"
              >
                {copied === 'email' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                {copied === 'email' ? 'Copied!' : 'Copy email'}
              </button>
              <a
                href={`mailto:${contact.supportEmail}?subject=${encodeURIComponent(`[${site.name}] Question`)}`}
                className="btn-secondary !px-3 !py-1.5 text-xs"
              >
                <Mail className="h-3.5 w-3.5" />
                Open email app
              </a>
            </div>

            <p className="mt-5 border-t border-white/5 pt-4 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Phone
            </p>
            <a
              href={contact.phoneHref}
              className="mt-1 block font-display text-base font-semibold text-white transition hover:text-cyan-200"
            >
              {contact.phoneDisplay}
            </a>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void copyValue(contact.phone, 'phone')}
                className={cn('btn-secondary !px-3 !py-1.5 text-xs', copied === 'phone' && '!border-emerald-400/40')}
                aria-live="polite"
              >
                {copied === 'phone' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                {copied === 'phone' ? 'Copied!' : 'Copy phone'}
              </button>
              <a href={contact.phoneHref} className="btn-secondary !px-3 !py-1.5 text-xs">
                <Phone className="h-3.5 w-3.5" />
                Call now
              </a>
            </div>
          </section>

          <div className="grid grid-cols-2 gap-2">
            <div className="glass rounded-2xl px-3 py-3">
              <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                <Clock className="h-3 w-3" /> Reply time
              </p>
              <p className="mt-1 text-xs font-semibold text-emerald-200">{contact.responseTime}</p>
            </div>
            <div className="glass rounded-2xl px-3 py-3">
              <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                <MapPin className="h-3 w-3" /> Based in
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-200">{contact.location}</p>
            </div>
          </div>

          <section className="glass rounded-3xl p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-cyan-300" />
              For a faster fix
            </p>
            <ul className="mt-3 space-y-2 text-[11px] leading-relaxed text-slate-400">
              {tips.map((tip) => (
                <li key={tip} className="flex gap-2">
                  <span className="text-cyan-300">·</span>
                  {tip}
                </li>
              ))}
            </ul>
            <p className="mt-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-2 text-[11px] leading-relaxed text-emerald-100/90">
              Your files never reach us. Everything you send here is a plain text message.
            </p>
          </section>
        </div>

        {/* Form */}
        <div className="lg:col-span-3">
          {status === 'sent' || status === 'mailto' ? (
            <div className="glass animate-pop rounded-3xl p-6 ring-1 ring-emerald-400/20">
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
                {status === 'sent' ? (
                  <CheckCircle2 className="h-6 w-6" />
                ) : (
                  <Mail className="h-6 w-6" />
                )}
              </span>
              <h2 className="mt-4 font-display text-xl font-semibold text-white">
                {status === 'sent' ? 'Message sent' : 'Finish it in your email app'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {status === 'sent'
                  ? `Thank you, ${name.trim().split(/\s+/)[0]}. We read every message and reply ${contact.responseTime.toLowerCase()}.`
                  : 'Your email app opened with the message ready to send. Press send there and it will reach us.'}
              </p>
              <p className="mt-2 text-[11px] text-slate-500">
                Sent to {contact.supportEmail}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStatus('idle')
                    setMessage('')
                  }}
                  className="btn-secondary"
                >
                  Send another message
                </button>
                {status === 'mailto' && (
                  <a href={mailtoHref()} className="btn-primary">
                    <Mail className="h-4 w-4" />
                    Open the email again
                  </a>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={(event) => void submit(event)} className="glass space-y-4 rounded-3xl p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs text-slate-400">
                  Your name
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    required
                    maxLength={80}
                    className="field mt-1"
                  />
                </label>
                <label className="block text-xs text-slate-400">
                  Your email
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    maxLength={120}
                    className="field mt-1"
                  />
                </label>
              </div>

              <label className="block text-xs text-slate-400">
                Subject / Category
                <select
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  className="field mt-1"
                >
                  {contact.subjectOptions.map((option) => (
                    <option key={option} value={option} className="bg-panel text-slate-100">
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs text-slate-400">
                Message
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={7}
                  required
                  maxLength={4000}
                  placeholder="Tell us what happened, which tool you used and what you expected."
                  className="field mt-1 resize-y leading-relaxed"
                />
              </label>

              {/* Honeypot: hidden from people, filled only by bots. */}
              <input
                type="checkbox"
                name="botcheck"
                tabIndex={-1}
                autoComplete="off"
                checked={botcheck === '1'}
                onChange={(event) => setBotcheck(event.target.checked ? '1' : '')}
                className="hidden"
                aria-hidden
              />

              {error && <Notice>{error}</Notice>}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-1.5 text-[11px] text-slate-500">
                  {contact.web3formsKey ? (
                    <>
                      <Mail className="mt-0.5 h-3 w-3 shrink-0" />
                      Sends straight to our inbox.
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-300/80" />
                      No form key set, so your email app opens with the message ready.
                    </>
                  )}
                </p>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="btn-primary shrink-0 !px-6 !py-3"
                >
                  {status === 'sending' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {status === 'sending' ? 'Sending…' : 'Send message'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
