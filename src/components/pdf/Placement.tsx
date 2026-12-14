import type { Anchor } from '../../lib/pdf'
import { cn } from '../../lib/utils'

const spots: { id: Anchor; label: string }[] = [
  { id: 'top-left', label: 'Top left' },
  { id: 'top-center', label: 'Top center' },
  { id: 'top-right', label: 'Top right' },
  { id: 'middle-left', label: 'Middle left' },
  { id: 'center', label: 'Center' },
  { id: 'middle-right', label: 'Middle right' },
  { id: 'bottom-left', label: 'Bottom left' },
  { id: 'bottom-center', label: 'Bottom center' },
  { id: 'bottom-right', label: 'Bottom right' },
]

type Props = {
  anchor: Anchor
  onAnchor: (anchor: Anchor) => void
  margin: number
  onMargin: (margin: number) => void
  marginLabel?: string
}

/** 3x3 position picker plus a margin field. Used by every placement tool. */
export default function Placement({
  anchor,
  onAnchor,
  margin,
  onMargin,
  marginLabel = 'Margin (pt)',
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-black/25 p-1.5">
        {spots.map((spot) => (
          <button
            key={spot.id}
            type="button"
            onClick={() => onAnchor(spot.id)}
            aria-label={spot.label}
            aria-pressed={anchor === spot.id}
            className={cn(
              'grid h-7 w-9 place-items-center rounded-md transition',
              anchor === spot.id
                ? 'bg-cyan-400/25 shadow-[0_0_14px_-4px_rgba(34,211,238,0.9)]'
                : 'hover:bg-white/10',
            )}
          >
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                anchor === spot.id ? 'bg-cyan-200' : 'bg-slate-600',
              )}
            />
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-xs text-slate-400">
        {marginLabel}
        <input
          type="number"
          min={0}
          max={400}
          value={margin}
          onChange={(event) => onMargin(Number(event.target.value) || 0)}
          className="field !w-24 !py-2 !px-3 text-xs"
        />
      </label>
    </div>
  )
}
