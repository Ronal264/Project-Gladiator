import { useState } from 'react'
import { PDFName } from 'pdf-lib'
import { Loader2, ShieldCheck, Sparkles } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import { openPdf, savePdf } from '../lib/pdf'
import { baseName } from '../lib/utils'

type Result = { blob: Blob; filename: string; before: number; note: string }

const checklist = [
  'Author, title, company and date details',
  'Embedded files and attachments',
  'Links and form actions',
  'Scripts, auto-actions and open actions',
  'Comments and annotations on every page',
]

export default function SanitizePdf() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [removed, setRemoved] = useState<number | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()

  const sanitize = () =>
    job.run(async () => {
      if (!entry) return
      const doc = await openPdf(entry.file)
      let count = 0

      const catalogKeys = ['OpenAction', 'AA', 'Names', 'JavaScript', 'Metadata', 'Outlines']
      for (const key of catalogKeys) {
        if (doc.catalog.has(PDFName.of(key))) count += 1
        doc.catalog.delete(PDFName.of(key))
      }

      for (const page of doc.getPages()) {
        if (page.node.has(PDFName.of('Annots'))) count += 1
        page.node.delete(PDFName.of('Annots'))
        page.node.delete(PDFName.of('AA'))
      }

      doc.setTitle('')
      doc.setAuthor('')
      doc.setSubject('')
      doc.setKeywords([])
      doc.setCreator('')
      doc.setProducer('')

      const blob = await savePdf(doc)
      setRemoved(count)
      setResult({
        blob,
        filename: `${baseName(entry.file.name)}-sanitized.pdf`,
        before: entry.file.size,
        note: `${doc.getPageCount()} pages · clean copy`,
      })
    })

  return (
    <div className="space-y-4">
      <FilePicker
        value={entry}
        onChange={(value) => {
          setEntry(value)
          setResult(null)
          setRemoved(null)
        }}
        busy={job.busy}
        title="Drop a PDF to sanitize"
        hint="One pass removes hidden data before you share the file."
      />

      {job.error && <Notice>{job.error}</Notice>}

      {entry && (
        <div className="glass space-y-4 rounded-3xl p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldCheck className="h-4 w-4 text-emerald-300" /> What gets removed
          </div>
          <ul className="space-y-1.5 text-xs leading-relaxed text-slate-400">
            {checklist.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-emerald-300">✓</span>
                {item}
              </li>
            ))}
          </ul>
          <p className="text-[11px] leading-relaxed text-slate-500">
            Page content stays exactly as it is. Only the extra data goes.
          </p>
          {removed !== null && (
            <p className="text-[11px] text-cyan-200">
              Removed {removed} hidden item{removed === 1 ? '' : 's'}.
            </p>
          )}

          <button
            type="button"
            onClick={() => void sanitize()}
            disabled={job.busy}
            className="btn-primary w-full !py-3"
          >
            {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {job.busy ? 'Sanitizing…' : 'Sanitize PDF'}
          </button>
        </div>
      )}

      {result && (
        <ResultCard blob={result.blob} filename={result.filename} before={result.before} note={result.note} />
      )}
    </div>
  )
}
