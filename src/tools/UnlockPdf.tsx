import { useState } from 'react'
import { FileText, Loader2, LockOpen, ShieldCheck, X } from 'lucide-react'
import Dropzone from '../components/Dropzone'
import Notice from '../components/Notice'
import PasswordPrompt from '../components/PasswordPrompt'
import ResultCard from '../components/ResultCard'
import { baseName, formatBytes } from '../lib/utils'
import {
  isPasswordError,
  isPdfFile,
  loadPdfFile,
  passwordErrorMessage,
  pdfErrorMessage,
  unlockPdfFile,
} from '../utils/pdfLoader'

type Result = { blob: Blob; filename: string; before: number; note: string }

export default function UnlockPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [pages, setPages] = useState<number | null>(null)
  const [locked, setLocked] = useState(false)
  const [checking, setChecking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [progress, setProgress] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)

  const reset = () => {
    setFile(null)
    setPages(null)
    setLocked(false)
    setError(null)
    setPasswordError(null)
    setProgress(null)
    setResult(null)
  }

  const addFiles = async (files: File[]) => {
    const picked = files.find(isPdfFile)
    if (!picked) {
      setError('Please choose a PDF file.')
      return
    }
    setFile(picked)
    setResult(null)
    setError(null)
    setPasswordError(null)
    setPages(null)
    setLocked(false)
    setChecking(true)
    try {
      const loaded = await loadPdfFile(picked)
      setPages(loaded.pages)
    } catch (caught) {
      if (isPasswordError(caught)) {
        setLocked(true)
      } else {
        setFile(null)
        setError(pdfErrorMessage(caught))
      }
    } finally {
      setChecking(false)
    }
  }

  const unlock = async (password: string) => {
    if (!file) return
    setBusy(true)
    setPasswordError(null)
    setProgress('Checking the password…')
    try {
      const unlocked = await unlockPdfFile(file, password, setProgress)
      setPages(unlocked.pages)
      setLocked(false)
      setResult({
        blob: unlocked.file,
        filename: `${baseName(file.name)}-unlocked.pdf`,
        before: file.size,
        note: 'password removed',
      })
    } catch (caught) {
      if (isPasswordError(caught)) {
        setPasswordError(passwordErrorMessage(caught))
      } else {
        setError(pdfErrorMessage(caught))
      }
    } finally {
      setProgress(null)
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      {!file && (
        <Dropzone
          accept="application/pdf,.pdf"
          multiple={false}
          onFiles={(files) => void addFiles(files)}
          title="Drop the protected PDF here"
          hint="Enter the password when asked. It never leaves your device."
          disabled={checking}
          icon={
            checking ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <LockOpen className="h-6 w-6" strokeWidth={1.8} />
            )
          }
        />
      )}

      {file && (
        <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-emerald-300/20 bg-emerald-300/10 text-emerald-200">
            <FileText className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-100">{file.name}</p>
            <p className="text-[11px] text-slate-400">
              {formatBytes(file.size)}
              {pages ? ` · ${pages} pages` : ''}
              {checking ? ' · checking…' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            disabled={busy}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-white"
            aria-label="Remove file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && <Notice>{error}</Notice>}

      {locked && (
        <PasswordPrompt
          fileName={file?.name}
          error={passwordError}
          busy={busy}
          progress={progress}
          onUnlock={(password) => void unlock(password)}
          onCancel={reset}
        />
      )}

      {file && !locked && !checking && (
        <div className="glass space-y-4 rounded-3xl p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            {result ? 'The password is gone' : 'This PDF has no password'}
          </p>
          <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] leading-relaxed text-slate-400">
            {result
              ? 'The copy is rebuilt page by page, so every viewer can open it. Text becomes pictures, so it can no longer be selected.'
              : 'Nothing needs unlocking. Add a protected file if you want a password-free copy.'}
          </p>
          <button type="button" onClick={reset} className="btn-secondary w-full !py-3">
            Add another PDF
          </button>
        </div>
      )}

      {result && (
        <ResultCard
          blob={result.blob}
          filename={result.filename}
          before={result.before}
          note={result.note}
          compare={false}
        />
      )}
    </div>
  )
}
