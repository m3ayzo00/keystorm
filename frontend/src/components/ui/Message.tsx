import clsx from 'clsx'
import { CircleAlert, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from './Button'

interface Props {
  icon: LucideIcon
  title: string
  children?: ReactNode
  action?: ReactNode
  className?: string
}

/** Used when there is nothing to show: an empty cart, no results, an unknown page. */
export function EmptyMessage({ icon: Icon, title, children, action, className }: Props) {
  return (
    <div className={clsx('flex flex-col items-center gap-3 rounded-panel border border-line/60 bg-panel/70 px-6 py-14 text-center', className)}>
      <span className="grid size-14 place-items-center rounded-full bg-raised text-violet-soft">
        <Icon aria-hidden className="size-7" />
      </span>
      <h2 className="text-xl">{title}</h2>
      {children && <div className="max-w-md text-muted">{children}</div>}
      {action && <div className="mt-2 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}

/** Used when a request failed. Only the failed part of the page shows it, the rest keeps working. */
export function ErrorMessage({ error, onRetry, action, className }: { error: Error; onRetry?: () => void; action?: ReactNode; className?: string }) {
  return (
    <div role="alert" className={clsx('flex flex-col items-center gap-3 rounded-panel border border-coral/40 bg-panel/70 px-6 py-10 text-center', className)}>
      <CircleAlert aria-hidden className="size-8 text-coral" />
      <p className="max-w-md">{error.message}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {onRetry && (
          <Button look="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )}
        {action}
      </div>
    </div>
  )
}
