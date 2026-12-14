import { useEffect, useRef, useState } from 'react'
import { Eraser } from 'lucide-react'

type Props = {
  onChange: (dataUrl: string | null) => void
}

/** Draw a signature with a mouse, pen or finger. */
export default function SignPad({ onChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const [hasInk, setHasInk] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ratio = window.devicePixelRatio || 1
    canvas.width = 640 * ratio
    canvas.height = 220 * ratio
    const context = canvas.getContext('2d')
    if (!context) return
    context.scale(ratio, ratio)
    context.lineWidth = 3
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.strokeStyle = '#0b1220'
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, 640, 220)
  }, [])

  const pointFrom = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * 640,
      y: ((event.clientY - rect.top) / rect.height) * 220,
    }
  }

  const finish = () => {
    if (!drawing.current) return
    drawing.current = false
    const canvas = canvasRef.current
    if (!canvas) return
    onChange(canvas.toDataURL('image/png'))
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="label !mb-0">Draw your signature</span>
        <button
          type="button"
          onClick={() => {
            const canvas = canvasRef.current
            const context = canvas?.getContext('2d')
            if (!canvas || !context) return
            context.fillStyle = '#ffffff'
            context.fillRect(0, 0, 640, 220)
            setHasInk(false)
            onChange(null)
          }}
          className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 transition hover:text-rose-300"
        >
          <Eraser className="h-3.5 w-3.5" /> Clear
        </button>
      </div>
      <canvas
        ref={canvasRef}
        onPointerDown={(event) => {
          const canvas = canvasRef.current
          const context = canvas?.getContext('2d')
          if (!context) return
          drawing.current = true
          const { x, y } = pointFrom(event)
          context.beginPath()
          context.moveTo(x, y)
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!drawing.current) return
          const context = canvasRef.current?.getContext('2d')
          if (!context) return
          const { x, y } = pointFrom(event)
          context.lineTo(x, y)
          context.stroke()
          setHasInk(true)
        }}
        onPointerUp={finish}
        onPointerLeave={finish}
        className="h-[140px] w-full cursor-crosshair touch-none rounded-2xl border border-white/15 bg-white"
      />
      <p className="mt-1.5 text-[11px] text-slate-500">
        {hasInk ? 'Looks good. Place it on the page below.' : 'Sign in the white box above.'}
      </p>
    </div>
  )
}
