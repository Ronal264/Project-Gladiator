import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { FileType2, Loader2 } from 'lucide-react'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import {
  hexColor,
  paperSizes,
  pdfSafeText,
  savePdf,
  standardFont,
  wrapText,
  type PaperKey,
} from '../lib/pdf'
import { cn } from '../lib/utils'

type Result = { blob: Blob; filename: string; before: number; note: string }

const papers = Object.entries(paperSizes) as [PaperKey, { label: string; width: number; height: number }][]

export default function TextToPdf() {
  const [text, setText] = useState('')
  const [paper, setPaper] = useState<PaperKey>('a4')
  const [size, setSize] = useState(11)
  const [margin, setMargin] = useState(56)
  const [filename, setFilename] = useState('notes')
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()

  const build = () =>
    job.run(async () => {
      if (!text.trim()) throw new Error('Type or paste some text first.')
      const pageSize = paperSizes[paper]
      const doc = await PDFDocument.create()
      doc.setTitle(filename)
      const font = await standardFont(doc)
      const lineHeight = size * 1.45
      const maxWidth = pageSize.width - margin * 2

      let page = doc.addPage([pageSize.width, pageSize.height])
      let y = pageSize.height - margin

      // Helvetica writes WinAnsi only. Swap the rest so an emoji cannot fail the export.
      for (const line of wrapText(pdfSafeText(text), font, size, maxWidth)) {
        if (y < margin + lineHeight) {
          page = doc.addPage([pageSize.width, pageSize.height])
          y = pageSize.height - margin
        }
        if (line.trim()) {
          page.drawText(line, { x: margin, y, size, font, color: hexColor('#111827') })
        }
        y -= lineHeight
      }

      const bytes = await doc.save()
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' })
      setResult({
        blob,
        filename: `${filename.trim() || 'notes'}.pdf`,
        before: new Blob([text]).size,
        note: `${doc.getPageCount()} page${doc.getPageCount() === 1 ? '' : 's'}`,
      })
    })

  return (
    <div className="space-y-4">
      <div className="glass space-y-4 rounded-3xl p-5">
        <label className="block text-xs text-slate-400">
          Your text
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={9}
            placeholder="Paste your notes, an article or a letter here…"
            className="field mt-1 resize-y leading-relaxed"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-xs text-slate-400">
            File name
            <input
              value={filename}
              onChange={(event) => setFilename(event.target.value)}
              className="field mt-1 !py-2"
            />
          </label>
          <label className="text-xs text-slate-400">
            Text size
            <input
              type="number"
              min={7}
              max={28}
              value={size}
              onChange={(event) => setSize(Math.min(28, Math.max(7, Number(event.target.value) || 11)))}
              className="field mt-1 !py-2"
            />
          </label>
          <label className="text-xs text-slate-400">
            Margin
            <input
              type="number"
              min={20}
              max={140}
              value={margin}
              onChange={(event) => setMargin(Math.max(20, Number(event.target.value) || 56))}
              className="field mt-1 !py-2"
            />
          </label>
        </div>

        <div>
          <span className="label">Page size</span>
          <div className="flex flex-wrap gap-2">
            {papers.map(([key, value]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPaper(key)}
                className={cn('chip', paper === key && 'chip-active')}
              >
                {value.label}
              </button>
            ))}
          </div>
        </div>

        {job.error && <Notice>{job.error}</Notice>}

        <button
          type="button"
          onClick={() => void build()}
          disabled={job.busy || !text.trim()}
          className="btn-primary w-full !py-3"
        >
          {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileType2 className="h-4 w-4" />}
          {job.busy ? 'Writing…' : 'Create PDF'}
        </button>
      </div>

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
