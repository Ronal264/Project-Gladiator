import { useState } from 'react'
import { Loader2, Stamp } from 'lucide-react'
import FilePicker, { type PdfEntry } from '../components/pdf/FilePicker'
import Placement from '../components/pdf/Placement'
import Dropzone from '../components/Dropzone'
import Notice from '../components/Notice'
import ResultCard from '../components/ResultCard'
import { useJob } from '../hooks/useJob'
import { degrees } from 'pdf-lib'
import {
  anchorBox,
  degreesToRad,
  embedImage,
  hexColor,
  openPdf,
  pdfSafeText,
  savePdf,
  standardFont,
  type Anchor,
} from '../lib/pdf'
import { baseName, cn } from '../lib/utils'

type Result = { blob: Blob; filename: string; before: number; note: string }

export default function Watermark() {
  const [entry, setEntry] = useState<PdfEntry | null>(null)
  const [mode, setMode] = useState<'text' | 'image'>('text')
  const [text, setText] = useState('DRAFT')
  const [logo, setLogo] = useState<File | null>(null)
  const [size, setSize] = useState(58)
  const [opacity, setOpacity] = useState(0.18)
  const [angle, setAngle] = useState(45)
  const [anchor, setAnchor] = useState<Anchor>('center')
  const [margin, setMargin] = useState(24)
  const [widthPercent, setWidthPercent] = useState(40)
  const [result, setResult] = useState<Result | null>(null)
  const job = useJob()

  const apply = () =>
    job.run(async () => {
      if (!entry) return
      if (mode === 'image' && !logo) throw new Error('Pick a PNG or JPG logo first.')
      if (mode === 'text' && !text.trim()) throw new Error('Type the watermark text.')
      // Helvetica can only write WinAnsi characters, so drop the rest rather than fail.
      const mark = pdfSafeText(text)

      const doc = await openPdf(entry.file)
      const font = mode === 'text' ? await standardFont(doc, true) : null
      const image = mode === 'image' && logo ? await embedImage(doc, logo) : null

      for (const index of doc.getPageIndices()) {
        const page = doc.getPage(index)
        const { width, height } = page.getSize()

        if (font) {
          const textWidth = font.widthOfTextAtSize(mark, size)
          const box = anchorBox(width, height, textWidth, size, anchor, margin)
          const rad = degreesToRad(angle)
          const centerX = box.x + textWidth / 2
          const centerY = box.y + size / 2
          page.drawText(mark, {
            x: centerX - (textWidth / 2) * Math.cos(rad) + (size / 2) * Math.sin(rad),
            y: centerY - (textWidth / 2) * Math.sin(rad) - (size / 2) * Math.cos(rad),
            size,
            font,
            color: hexColor('#ef4444'),
            opacity,
            rotate: degrees(angle),
          })
        } else if (image) {
          const drawWidth = (width * widthPercent) / 100
          const drawHeight = (image.height / image.width) * drawWidth
          const box = anchorBox(width, height, drawWidth, drawHeight, anchor, margin)
          page.drawImage(image, {
            x: box.x,
            y: box.y,
            width: drawWidth,
            height: drawHeight,
            opacity,
          })
        }
      }

      const blob = await savePdf(doc)
      setResult({
        blob,
        filename: `${baseName(entry.file.name)}-watermarked.pdf`,
        before: entry.file.size,
        note: `${entry.pages} pages marked`,
      })
    })

  return (
    <div className="space-y-4">
      <FilePicker
        value={entry}
        onChange={(value) => {
          setEntry(value)
          setResult(null)
        }}
        busy={job.busy}
        title="Drop a PDF to watermark"
        hint="Text or a logo, on every page."
      />

      {job.error && <Notice>{job.error}</Notice>}

      {entry && (
        <div className="glass space-y-5 rounded-3xl p-5">
          <div className="flex gap-2">
            {(['text', 'image'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setMode(option)}
                className={cn('chip', mode === option && 'chip-active')}
              >
                {option === 'text' ? 'Text watermark' : 'Logo image'}
              </button>
            ))}
          </div>

          {mode === 'text' ? (
            <>
              <label className="block text-xs text-slate-400">
                Watermark text
                <input
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  className="field mt-1"
                  placeholder="DRAFT"
                />
              </label>
              <label className="block text-xs text-slate-400">
                Text size ({size}pt)
                <input
                  type="range"
                  min={14}
                  max={140}
                  value={size}
                  onChange={(event) => setSize(Number(event.target.value))}
                  className="mt-2"
                />
              </label>
              <label className="block text-xs text-slate-400">
                Angle ({angle}°)
                <input
                  type="range"
                  min={0}
                  max={90}
                  value={angle}
                  onChange={(event) => setAngle(Number(event.target.value))}
                  className="mt-2"
                />
              </label>
            </>
          ) : (
            <>
              {logo ? (
                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                  <span className="truncate text-sm text-slate-200">{logo.name}</span>
                  <button type="button" onClick={() => setLogo(null)} className="btn-ghost !px-3 !py-1 text-xs">
                    Change
                  </button>
                </div>
              ) : (
                <Dropzone
                  accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                  multiple={false}
                  onFiles={(files) => setLogo(files[0] ?? null)}
                  title="Drop your logo"
                  hint="PNG with a transparent background works best."
                  compact
                />
              )}
              <label className="block text-xs text-slate-400">
                Logo width ({widthPercent}% of page)
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={widthPercent}
                  onChange={(event) => setWidthPercent(Number(event.target.value))}
                  className="mt-2"
                />
              </label>
            </>
          )}

          <label className="block text-xs text-slate-400">
            Opacity ({Math.round(opacity * 100)}%)
            <input
              type="range"
              min={5}
              max={100}
              value={Math.round(opacity * 100)}
              onChange={(event) => setOpacity(Number(event.target.value) / 100)}
              className="mt-2"
            />
          </label>

          <div>
            <span className="label">Position</span>
            <Placement anchor={anchor} onAnchor={setAnchor} margin={margin} onMargin={setMargin} />
          </div>

          <button
            type="button"
            onClick={() => void apply()}
            disabled={job.busy}
            className="btn-primary w-full !py-3"
          >
            {job.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Stamp className="h-4 w-4" />}
            {job.busy ? 'Adding watermark…' : 'Add watermark'}
          </button>
        </div>
      )}

      {result && (
        <ResultCard blob={result.blob} filename={result.filename} before={result.before} note={result.note} />
      )}
    </div>
  )
}
