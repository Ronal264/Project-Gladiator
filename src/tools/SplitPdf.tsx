import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { FileText, Loader2, Scissors, X } from 'lucide-react'
import Dropzone from '../components/Dropzone'
import Notice from '../components/Notice'
import PasswordPrompt from '../components/PasswordPrompt'
import ResultCard from '../components/ResultCard'
import { baseName, formatBytes, parsePageGroups } from '../lib/utils'
import {
  isPasswordError,
  isPdfFile,
  loadPdfFile,
  passwordErrorMessage,
  pdfErrorMessage,
  unlockPdfFile,
} from '../utils/pdfLoader'

type Loaded = { file: File; pageCount: number }
type Result = { blob: Blob; filename: string; before: number; note: string }

export default function SplitPdf() {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [ranges, setRanges] = useState('1-3, 5')
  const [mode, setMode] = useState<'single' | 'separate'>('single')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [lockedFile, setLockedFile] = useState<File | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [progress, setProgress] = useState<string | null>(null)

  const useEntry = (file: File, pageCount: number) => {
    setLoaded({ file, pageCount })
    setRanges(pageCount > 1 ? `1-${Math.min(3, pageCount)}` : '1')
  }

  const addFile = async (files: File[]) => {
    const file = files.find(isPdfFile)
    if (!file) {
      setError('Please choose a PDF file.')
      return
    }
    setBusy(true)
    setError(null)
    setResult(null)
    setPasswordError(null)
    try {
      const loadedFile = await loadPdfFile(file)
      useEntry(file, loadedFile.pages)
    } catch (caught) {
      if (isPasswordError(caught)) {
        setLockedFile(file)
      } else {
        setLoaded(null)
        setError(pdfErrorMessage(caught))
      }
    } finally {
      setBusy(false)
    }
  }

  const unlock = async (password: string) => {
    if (!lockedFile) return
    setBusy(true)
    setPasswordError(null)
    setProgress('Checking the password…')
    try {
      const unlocked = await unlockPdfFile(lockedFile, password, setProgress)
      setLockedFile(null)
      useEntry(unlocked.file, unlocked.pages)
    } catch (caught) {
      if (isPasswordError(caught)) setPasswordError(passwordErrorMessage(caught))
      else setError(pdfErrorMessage(caught))
    } finally {
      setProgress(null)
      setBusy(false)
    }
  }

  const extract = async () => {
    if (!loaded || busy) return
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const source = await PDFDocument.load(await loaded.file.arrayBuffer())
      const total = source.getPageCount()
      const parsed = parsePageGroups(ranges, total)
      if ('error' in parsed) throw new Error(parsed.error)
      const { groups } = parsed
      const prefix = baseName(loaded.file.name)

      if (mode === 'single' || groups.length === 1) {
        const pages =
          mode === 'single'
            ? Array.from(new Set(groups.flat())).sort((a, b) => a - b)
            : groups[0]
        const output = await PDFDocument.create()
        const copied = await output.copyPages(
          source,
          pages.map((page) => page - 1),
        )
        copied.forEach((page) => output.addPage(page))
        const bytes = await output.save()
        setResult({
          blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
          filename: `${prefix}-pages.pdf`,
          before: loaded.file.size,
          note: `${pages.length} of ${total} pages`,
        })
      } else {
        const { default: JSZip } = await import('jszip')
        const zip = new JSZip()
        for (let index = 0; index < groups.length; index += 1) {
          const group = groups[index]
          const output = await PDFDocument.create()
          const copied = await output.copyPages(
            source,
            group.map((page) => page - 1),
          )
          copied.forEach((page) => output.addPage(page))
          zip.file(`${prefix}-part-${index + 1}.pdf`, new Uint8Array(await output.save()))
        }
        const blob = await zip.generateAsync({ type: 'blob' })
        setResult({
          blob,
          filename: `${prefix}-split.zip`,
          before: loaded.file.size,
          note: `${groups.length} PDFs in a ZIP`,
        })
      }
    } catch (extractError) {
      setError(extractError instanceof Error ? extractError.message : 'The pages could not be extracted.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      {lockedFile ? (
        <PasswordPrompt
          fileName={lockedFile.name}
          error={passwordError}
          busy={busy}
          progress={progress}
          onUnlock={(password) => void unlock(password)}
          onCancel={() => {
            setLockedFile(null)
            setPasswordError(null)
            setProgress(null)
          }}
        />
      ) : !loaded ? (
        <Dropzone
          accept="application/pdf,.pdf"
          multiple={false}
          onFiles={(files) => void addFile(files)}
          title="Drop one PDF here"
          hint="The page count shows as soon as the file is loaded."
          disabled={busy}
          icon={busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <FileText className="h-6 w-6" strokeWidth={1.8} />}
        />
      ) : (
        <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-indigo-300/20 bg-indigo-400/10 text-indigo-200">
            <FileText className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-100">{loaded.file.name}</p>
            <p className="text-[11px] text-slate-400">
              {loaded.pageCount} page{loaded.pageCount === 1 ? '' : 's'} · {formatBytes(loaded.file.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setLoaded(null)
              setResult(null)
              setError(null)
            }}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-white"
            aria-label="Remove file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && <Notice>{error}</Notice>}

      {loaded && (
        <div className="glass space-y-5 rounded-3xl p-5">
          <div>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <label htmlFor="page-ranges" className="label !mb-0">
                Pages to extract
              </label>
              <span className="text-[11px] text-slate-500">Example: 1-3, 5</span>
            </div>
            <input
              id="page-ranges"
              value={ranges}
              onChange={(event) => setRanges(event.target.value)}
              placeholder="1-3, 5"
              className="field font-mono"
              autoComplete="off"
              spellCheck={false}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                className="chip"
                onClick={() => setRanges(`1-${loaded.pageCount}`)}
              >
                All pages
              </button>
              <button type="button" className="chip" onClick={() => setRanges('1')}>
                First page
              </button>
              <button
                type="button"
                className="chip"
                onClick={() => setRanges(`1; 2; 3`)}
                disabled={loaded.pageCount < 3}
              >
                Each page separately
              </button>
            </div>
          </div>

          <div>
            <span className="label">Output</span>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                { id: 'single' as const, title: 'One PDF', note: 'All selected pages in one file' },
                { id: 'separate' as const, title: 'Separate PDFs', note: 'One file per range, in a ZIP' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setMode(option.id)}
                  aria-pressed={mode === option.id}
                  className={
                    mode === option.id
                      ? 'rounded-2xl border border-cyan-400/40 bg-cyan-400/10 px-4 py-3 text-left transition'
                      : 'rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left transition hover:border-white/20 hover:bg-white/[0.06]'
                  }
                >
                  <span className="block text-sm font-semibold text-white">{option.title}</span>
                  <span className="mt-0.5 block text-[11px] text-slate-400">{option.note}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void extract()}
            disabled={busy || !ranges.trim()}
            className="btn-primary w-full !py-3"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scissors className="h-4 w-4" />}
            {busy ? 'Extracting…' : 'Extract pages'}
          </button>
        </div>
      )}

      {result && (
        <ResultCard blob={result.blob} filename={result.filename} before={result.before} note={result.note} />
      )}
    </div>
  )
}
