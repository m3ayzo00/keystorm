import clsx from 'clsx'
import { Gamepad2 } from 'lucide-react'
import { useState } from 'react'

/** The cover of a product. If the picture is missing we show a neutral tile instead of a broken image. */
export function Cover({ src, title, className, eager = false }: { src: string | null; title: string; className?: string; eager?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (!src || failedSrc === src) {
    return (
      <div role="img" aria-label={`Cover of ${title}`} className={clsx('grid aspect-2/3 place-items-center bg-linear-to-b from-raised to-brand-deep', className)}>
        <Gamepad2 aria-hidden className="size-1/3 max-w-16 text-violet-soft/60" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={`Cover of ${title}`}
      width={600}
      height={900}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailedSrc(src)}
      className={clsx('aspect-2/3 object-cover', className)}
    />
  )
}
