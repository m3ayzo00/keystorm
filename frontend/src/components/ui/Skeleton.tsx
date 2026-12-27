import clsx from 'clsx'

/** A grey shape in the place of content that is still loading. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={clsx('relative overflow-hidden rounded-control bg-raised/70', className)}>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-linear-to-r from-transparent via-white/8 to-transparent" />
    </div>
  )
}

/** Tells people with a screen reader what the grey shapes mean. */
export function Loading({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}
