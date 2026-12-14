import { useState } from 'react'
import { Check, Copy, Download, Loader2 } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Notice from '../components/Notice'
import { useJob } from '../hooks/useJob'
import { extractText } from '../lib/pdfText'
import { baseName, downloadBlob } from '../lib/utils'

export default function PdfToText() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [text, setText] = useState('')
  const [progress, setProgress] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const job = useJob()

  const read = () =>
    job.run(async () => {
      if (!entry) return
      setText('')
      const result = await extractText(
        entry.file,
        (done, total) => setProgress(`Read page ${done} of ${total}…`),
        entry.password,
      )
      setProgress(null)
      const joined = result.pages
        .map((page, index) => `--- Page ${index + 1} ---\n${page}`)
        .join('\n\n')
      if (!joined.replace(/--- Page \d+ ---/g, '').trim()) {
        throw new Error(
          'This PDF has no text layer, so it is probably a scan. You need an OCR step first.',
        )
      }
      setText(joined)
    })

  return (
    <div className="space-y-4">
      <FilePicker
        value={entry}
        onChange={(value) => {
          setEntry(value)
          setText('')
        }}
        busy={job.busy}
        title="Drop a PDF to read"
        hint="The text is read on your device, page by page."
      />

      {job.error && <Notice>{job.error}</Notice>}

      {entry && (
        <div className="glass space-y-4 rounded-3xl p-5">
          {progress && <p className="text-[11px] text-cyan-200">{progress}</p>}

          {text ? (
            <>
              <textarea
                readOnly
                value={text}
                rows={12}
                className="field resize-y font-mono text-xs leading-relaxed"
              />
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(text).then(() => {
                      setCopied(true)
                      window.setTimeout(() => setCopied(false), 2000)
                    })
                  }}
                  className="btn-secondary flex-1"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied' : 'Copy text'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadBlob(new Blob([text], { type: 'text/plain' }), `${baseName(entry.file.name)}.txt`)
                  }
                  className="btn-primary flex-1"
                >
                  <Download className="h-4 w-4" /> Download .txt
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void read()}
              disabled={job.busy}
              className="btn-primary w-full !py-3"
            >
              {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {job.busy ? 'Reading…' : 'Read the text'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
