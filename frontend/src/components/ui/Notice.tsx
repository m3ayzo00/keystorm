import clsx from 'clsx'
import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import type { ReactNode } from 'react'

const tones = {
  info: { icon: Info, style: 'border-violet/40 bg-violet/10 text-violet-soft' },
  success: { icon: CircleCheck, style: 'border-mint/40 bg-mint/10 text-mint' },
  error: { icon: CircleAlert, style: 'border-coral/50 bg-coral/10 text-coral' },
}

export function Notice({ tone = 'info', title, children, className }: { tone?: keyof typeof tones; title?: string; children?: ReactNode; className?: string }) {
  const { icon: Icon, style } = tones[tone]
  return (
    <div role={tone === 'error' ? 'alert' : undefined} className={clsx('flex gap-3 rounded-card border p-4 text-sm', style, className)}>
      <Icon aria-hidden className="mt-px size-5 shrink-0" />
      <div>
        {title && <p className="font-bold">{title}</p>}
        {children && <div className="text-ink/90">{children}</div>}
      </div>
    </div>
  )
}
