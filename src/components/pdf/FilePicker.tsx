import { FilePlus2, FileText, Loader2, Lock, LockOpen } from 'lucide-react'
import { useState } from 'react'
import Dropzone from '../Dropzone'
import Notice from '../Notice'
import PasswordPrompt from '../PasswordPrompt'
import { formatBytes } from '../../lib/utils'
import {
  isPasswordError,
  isPdfFile,
  loadPdfFile,
  passwordErrorMessage,
  pdfErrorMessage,
  unlockPdfFile,
} from '../../utils/pdfLoader'

export type PdfEntry = { file: File; pages: number; password?: string; unlocked?: boolean }

type Props = {
  value: PdfEntry | null
  onChange: (entry: PdfEntry | null) => void
  busy?: boolean
  title?: string
  hint?: string
  accept?: string
  onError?: (message: string) => void
}

/**
 * Pick one PDF. A locked file shows a password box here, and the unlocked copy
 * (password-free bytes) goes to the tool, so every tool reads it normally.
 */
export default function FilePicker({
  value,
  onChange,
  busy = false,
  title = 'Drop your PDF here',
  hint = 'Click to browse, or drag a file in. It stays on your device.',
  accept = 'application/pdf,.pdf',
  onError,
}: Props) {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [lockedFile, setLockedFile] = useState<File | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [progress, setProgress] = useState<string | null>(null)

  const fail = (message: string) => {
    setError(message)
    onError?.(message)
  }

  const acceptFiles = async (files: File[]) => {
    const file = files.find(isPdfFile)
    if (!file) {
      fail('Please choose a PDF file.')
      return
    }
    setLoading(true)
    setError(null)
    setLockedFile(null)
    setPasswordError(null)
    setProgress(null)
    try {
      const loaded = await loadPdfFile(file)
      onChange({ file, pages: loaded.pages })
    } catch (caught) {
      if (isPasswordError(caught)) {
        setLockedFile(file)
      } else {
        fail(pdfErrorMessage(caught))
      }
    } finally {
      setLoading(false)
    }
  }

  const unlock = async (password: string) => {
    if (!lockedFile) return
    setLoading(true)
    setPasswordError(null)
    setProgress('Checking the password…')
    try {
      const loaded = await unlockPdfFile(lockedFile, password, setProgress)
      setLockedFile(null)
      setProgress(null)
      onChange({ file: loaded.file, pages: loaded.pages, password, unlocked: true })
    } catch (caught) {
      setProgress(null)
      if (isPasswordError(caught)) {
        setPasswordError(passwordErrorMessage(caught))
      } else {
        fail(pdfErrorMessage(caught))
      }
    } finally {
      setLoading(false)
    }
  }

  if (value) {
    return (
      <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-400/10 text-cyan-200">
          <FileText className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-slate-100">{value.file.name}</p>
          <p className="text-[11px] text-slate-400">
            {value.pages} page{value.pages === 1 ? '' : 's'} · {formatBytes(value.file.size)} ·{' '}
            <span className="inline-flex items-center gap-1 text-emerald-300/80">
              {value.unlocked ? <LockOpen className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
              {value.unlocked ? 'unlocked copy' : 'local'}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onChange(null)
            setError(null)
            setLockedFile(null)
            setPasswordError(null)
          }}
          disabled={busy}
          className="btn-ghost !px-3 !py-1.5 text-xs"
          aria-label="Remove this file and start over"
          title="Remove this file and start over"
        >
          Start over
        </button>
      </div>
    )
  }

  if (lockedFile) {
    return (
      <PasswordPrompt
        fileName={lockedFile.name}
        error={passwordError}
        busy={loading || busy}
        progress={progress}
        onUnlock={(password) => void unlock(password)}
        onCancel={() => {
          setLockedFile(null)
          setPasswordError(null)
          setProgress(null)
        }}
      />
    )
  }

  return (
    <div className="space-y-3">
      <Dropzone
        accept={accept}
        multiple={false}
        onFiles={(files) => void acceptFiles(files)}
        title={title}
        hint={hint}
        disabled={busy || loading}
        icon={
          loading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <FilePlus2 className="h-6 w-6" strokeWidth={1.8} />
          )
        }
      />
      {error && <Notice>{error}</Notice>}
    </div>
  )
}
