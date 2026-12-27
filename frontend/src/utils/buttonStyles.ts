import clsx from 'clsx'

export type ButtonLook = 'action' | 'brand' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const looks: Record<ButtonLook, string> = {
  // Yellow is only for the most important action on a page: buy, pay, check out.
  action: 'bg-action text-dark hover:bg-action-hover',
  brand: 'bg-brand text-ink hover:bg-[#5a28cf]',
  outline: 'border border-line bg-panel text-ink hover:border-violet hover:bg-raised',
  ghost: 'text-violet-soft hover:bg-raised hover:text-ink',
  danger: 'border border-coral/50 text-coral hover:bg-coral/10',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 text-sm',
  md: 'min-h-11 px-5 text-[0.95rem]',
  lg: 'min-h-13 px-7 text-base',
}

/** Also used on links that look like a button. */
export const buttonStyles = (look: ButtonLook = 'brand', size: ButtonSize = 'md', extra?: string) =>
  clsx(
    'inline-flex items-center justify-center gap-2 rounded-control font-bold whitespace-nowrap transition-colors duration-150',
    'disabled:cursor-not-allowed disabled:opacity-50',
    looks[look],
    sizes[size],
    extra,
  )
