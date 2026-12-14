import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, FileText, KeyRound, Loader2, Lock, X } from 'lucide-react'
import { cn } from '../lib/utils'

type Props = {
  fileName?: string
  /** Shown under the input, e.g. "Incorrect password. Please try again." */
  error?: string | null
  busy?: boolean
  progress?: string | null
  /** Called with the typed password. Enter and the button both use it. */
  onUnlock: (password: string) => void
  onCancel?: () => void
  cancelLabel?: string
}

/**
 * Glass password box for a locked PDF. It never clears the uploaded file, so a
 * wrong password just asks again.
 */
export default function PasswordPrompt({
  fileName,
  error = null,
  busy = false,
  progress = null,
  onUnlock,
  onCancel,
  cancelLabel = 'Choose another file',
}: Props) {
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  // Every new error restarts the shake and brings the cursor back to the box.
  useEffect(() => {
    if (!error) return
    setShakeKey((value) => value + 1)
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [error])

  useEffect(() => {
    if (!busy) inputRef.current?.focus()
  }, [busy])

  return (
    <div
      key={shakeKey}
      className={cn(
        'glass rounded-3xl p-5 sm:p-6',
        error ? 'animate-shake ring-1 ring-rose-400/40' : 'animate-pop',
      )}
    >
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-amber-300/25 bg-amber-400/10 text-amber-200">
          <Lock className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white">This PDF is password-protected</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Enter the document password to unlock and continue.
          </p>
          {fileName && (
            <p className="mt-2 flex items-center gap-1.5 truncate text-[11px] text-slate-500">
              <FileText className="h-3 w-3 shrink-0" />
              <span className="truncate">{fileName}</span>
            </p>
          )}
        </div>
      </div>

      <form
        className="mt-5 space-y-3"
        onSubmit={(event) => {
          event.preventDefault()
          if (!password || busy) return
          onUnlock(password)
        }}
      >
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Document password
          </span>
          <span className="relative block">
            <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              ref={inputRef}
              type={visible ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Type the password"
              autoComplete="off"
              autoFocus
              spellCheck={false}
              aria-invalid={Boolean(error)}
              aria-label="Document password"
              disabled={busy}
              className={cn(
                'field mt-0 !pl-11 !pr-12',
                error && '!border-rose-400/60 !ring-2 !ring-rose-400/25',
              )}
            />
            <button
              type="button"
              onClick={() => setVisible((value) => !value)}
              className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label={visible ? 'Hide password' : 'Show password'}
              title={visible ? 'Hide password' : 'Show password'}
            >
              {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </span>
        </label>

        {error && (
          <p className="flex items-start gap-1.5 text-xs font-medium text-rose-300" role="alert">
            <X className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        )}

        {progress && !error && <p className="text-[11px] text-cyan-200">{progress}</p>}

        <button
          type="submit"
          disabled={busy || !password}
          className="btn-primary w-full !py-3"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
          {busy ? 'Unlocking…' : 'Unlock PDF'}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] text-slate-500">The password stays on your device.</p>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="text-xs text-slate-400 transition hover:text-white disabled:opacity-50"
          >
            {cancelLabel}
          </button>
        )}
      </div>
    </div>
  )
}
