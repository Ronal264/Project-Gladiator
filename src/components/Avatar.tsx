import { useEffect, useState } from 'react'
import { cn } from '../lib/utils'

type AvatarProps = {
  src?: string
  name: string
  /** Two letters shown when there is no picture. Built from the name by default. */
  monogram?: string
  className?: string
  textClassName?: string
}

/** Picture with a glass monogram fallback, so a missing file never looks broken. */
export default function Avatar({ src, name, monogram, className, textClassName }: AvatarProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const initials =
    monogram?.trim() ||
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ||
    'PG'

  return (
    <span
      className={cn(
        'relative grid shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-400/25 via-indigo-500/20 to-violet-500/25 text-white',
        className,
      )}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span
          aria-hidden
          className={cn(
            'font-display font-semibold tracking-wide text-white/90',
            textClassName ?? 'text-lg',
          )}
        >
          {initials}
        </span>
      )}
    </span>
  )
}
