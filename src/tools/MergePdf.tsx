import { useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import {
  ArrowDown,
  ArrowUp,
  FilePlus2,
  FileText,
  GripVertical,
  Loader2,
  Merge,
  Trash2,
} from 'lucide-react'
import Dropzone from '../components/Dropzone'
import Notice from '../components/Notice'
import PasswordPrompt from '../components/PasswordPrompt'
import ResultCard from '../components/ResultCard'
import { baseName, cn, formatBytes, uid } from '../lib/utils'
import {
  isPasswordError,
  isPdfFile,
  loadPdfFile,
  passwordErrorMessage,
  pdfErrorMessage,
  unlockPdfFile,
} from '../utils/pdfLoader'

type Item = { id: string; file: File }
type Result = { blob: Blob; filename: string; before: number; pages: number }

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

export default function MergePdf() {
  const [items, setItems] = useState<Item[]>([])
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(false)
  const [lockedFile, setLockedFile] = useState<File | null>(null)
  const [lockedQueue, setLockedQueue] = useState<File[]>([])
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [progress, setProgress] = useState<string | null>(null)
  const dragFrom = useRef<number | null>(null)

  const totalSize = items.reduce((sum, item) => sum + item.file.size, 0)

  const addFiles = (files: File[]) => {
    const pdfs = files.filter(isPdfFile)
    if (!pdfs.length) {
      setError('Please choose PDF files. Other formats are not supported here.')
      return
    }
    setResult(null)
    setError(null)
    setLoading(true)
    void (async () => {
      const ready: Item[] = []
      const locked: File[] = []
      for (const file of pdfs) {
        try {
          await loadPdfFile(file)
          ready.push({ id: uid(), file })
        } catch (caught) {
          if (isPasswordError(caught)) {
            locked.push(file)
          } else {
            setError(`“${file.name}” could not be read. Check the file and try again.`)
          }
        }
      }
      if (ready.length) setItems((prev) => [...prev, ...ready])
      if (locked.length) {
        setLockedFile(locked[0])
        setLockedQueue(locked.slice(1))
      }
      setLoading(false)
    })()
  }

  const unlock = async (password: string) => {
    if (!lockedFile) return
    setLoading(true)
    setPasswordError(null)
    setProgress('Checking the password…')
    try {
      const unlocked = await unlockPdfFile(lockedFile, password, setProgress)
      setItems((prev) => [...prev, { id: uid(), file: unlocked.file }])
      setLockedFile(lockedQueue[0] ?? null)
      setLockedQueue((prev) => prev.slice(1))
      setProgress(null)
    } catch (caught) {
      setProgress(null)
      if (isPasswordError(caught)) setPasswordError(passwordErrorMessage(caught))
      else setError(pdfErrorMessage(caught))
    } finally {
      setLoading(false)
    }
  }

  const reorder = (to: number) => {
    const from = dragFrom.current
    dragFrom.current = null
    if (from === null || from === to) return
    setItems((prev) => move(prev, from, to))
  }

  const merge = async () => {
    if (items.length < 2 || busy) return
    setBusy(true)
    setError(null)
    setResult(null)
    setDone(0)
    try {
      const merged = await PDFDocument.create()
      for (let index = 0; index < items.length; index += 1) {
        const item = items[index]
        let source: PDFDocument
        try {
          source = await PDFDocument.load(await item.file.arrayBuffer())
        } catch {
          throw new Error(
            `“${item.file.name}” could not be opened. It may be damaged or password protected.`,
          )
        }
        const pages = await merged.copyPages(source, source.getPageIndices())
        pages.forEach((page) => merged.addPage(page))
        setDone(index + 1)
      }
      const bytes = await merged.save()
      setResult({
        blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
        filename: `${baseName(items[0].file.name)}-merged.pdf`,
        before: totalSize,
        pages: merged.getPageCount(),
      })
    } catch (mergeError) {
      setError(mergeError instanceof Error ? mergeError.message : 'The PDFs could not be merged.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <Dropzone
        accept="application/pdf,.pdf"
        onFiles={(files) => addFiles(files)}
        title="Drop your PDF files here"
        hint="Two or more PDFs. Files stay on your device."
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

      {lockedFile && (
        <PasswordPrompt
          fileName={lockedFile.name}
          error={passwordError}
          busy={loading}
          progress={progress}
          onUnlock={(password) => void unlock(password)}
          onCancel={() => {
            setLockedFile(lockedQueue[0] ?? null)
            setLockedQueue((prev) => prev.slice(1))
            setPasswordError(null)
            setProgress(null)
          }}
          cancelLabel="Skip this file"
        />
      )}

      {items.length > 0 && (
        <div className="glass rounded-3xl p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3 px-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {items.length} file{items.length === 1 ? '' : 's'} · {formatBytes(totalSize)}
            </p>
            <button
              type="button"
              onClick={() => {
                setItems([])
                setResult(null)
                setError(null)
              }}
              className="text-xs text-slate-400 transition hover:text-rose-300"
            >
              Clear all
            </button>
          </div>

          <ul className="space-y-2">
            {items.map((item, index) => (
              <li
                key={item.id}
                draggable={!busy}
                onDragStart={() => {
                  dragFrom.current = index
                }}
                onDragEnd={() => {
                  dragFrom.current = null
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  reorder(index)
                }}
                className={cn(
                  'group flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5 transition hover:border-white/20 hover:bg-white/[0.05]',
                  busy && 'opacity-70',
                )}
              >
                <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-slate-600 group-hover:text-slate-400" />
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-cyan-400/25 bg-cyan-400/10 text-[10px] font-bold text-cyan-200">
                  {index + 1}
                </span>
                <FileText className="h-4 w-4 shrink-0 text-slate-500" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-slate-100">{item.file.name}</p>
                  <p className="text-[11px] text-slate-500">{formatBytes(item.file.size)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setItems((prev) => move(prev, index, index - 1))}
                    disabled={index === 0 || busy}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
                    aria-label={`Move ${item.file.name} up`}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setItems((prev) => move(prev, index, index + 1))}
                    disabled={index === items.length - 1 || busy}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
                    aria-label={`Move ${item.file.name} down`}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setItems((prev) => prev.filter((entry) => entry.id !== item.id))
                      setResult(null)
                    }}
                    disabled={busy}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                    aria-label={`Remove ${item.file.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {busy && (
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-violet-400 transition-all duration-300"
                style={{ width: `${Math.round((done / Math.max(items.length, 1)) * 100)}%` }}
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => void merge()}
            disabled={busy || items.length < 2}
            className="btn-primary mt-4 w-full !py-3"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Merge className="h-4 w-4" />}
            {busy
              ? `Merging ${Math.min(done + 1, items.length)} of ${items.length}…`
              : items.length < 2
                ? 'Add at least 2 PDFs'
                : `Merge ${items.length} PDFs`}
          </button>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            Drag the cards to change the order. Pages keep their original quality.
          </p>
        </div>
      )}

      {result && (
        <ResultCard
          blob={result.blob}
          filename={result.filename}
          before={result.before}
          note={`${result.pages} pages`}
        />
      )}
    </div>
  )
}
