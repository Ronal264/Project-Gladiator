import { cn } from '../lib/utils'

type AdSlotProps = {
  position: string
  className?: string
}

/**
 * Safe ad container. Renders nothing unless VITE_ENABLE_ADS=true,
 * so the layout keeps zero reserved height before ads are turned on.
 */
export default function AdSlot({ position, className }: AdSlotProps) {
  if (import.meta.env.VITE_ENABLE_ADS !== 'true') return null

  return (
    <div
      className={cn('mx-auto flex min-h-[90px] w-full max-w-3xl items-center justify-center', className)}
      data-ad-client={import.meta.env.VITE_ADSENSE_CLIENT || undefined}
      data-ad-slot={position}
      data-ad-format="auto"
      aria-label="Advertisement"
    />
  )
}
