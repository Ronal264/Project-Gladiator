import { cn } from '../lib/utils'

/** Ambient mesh-gradient background with a slow electric scan line. Fixed, behind all content. */
export default function AmbientBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('pointer-events-none fixed inset-0 -z-10 overflow-hidden', className)}
    >
      <div className="absolute inset-0 bg-obsidian" />
      <div className="absolute -left-48 -top-40 h-[36rem] w-[36rem] rounded-full bg-cyan-500/20 blur-[150px] animate-blob" />
      <div className="absolute -right-40 top-1/4 h-[34rem] w-[34rem] rounded-full bg-blue-600/20 blur-[150px] animate-blob [animation-delay:-7s]" />
      <div className="absolute bottom-[-18rem] left-1/3 h-[32rem] w-[32rem] rounded-full bg-violet-500/18 blur-[150px] animate-blob [animation-delay:-13s]" />
      <div className="absolute bottom-1/4 right-1/4 h-[20rem] w-[20rem] rounded-full bg-lime-300/10 blur-[130px] animate-blob [animation-delay:-4s]" />
      <div
        className="absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      <div className="absolute inset-x-0 top-0 h-24 animate-scan bg-gradient-to-b from-transparent via-cyan-400/[0.07] to-transparent" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
    </div>
  )
}
