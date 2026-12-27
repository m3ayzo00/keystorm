import clsx from 'clsx'
import { useEffect, useRef, useState, type ReactNode } from 'react'

interface Props {
  label: ReactNode
  buttonClassName?: string
  align?: 'left' | 'right'
  children: (close: () => void) => ReactNode
}

/** A button that shows a small panel with links. It closes with Escape, a click outside or when the focus leaves. */
export function Dropdown({ label, buttonClassName, align = 'left', children }: Props) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  return (
    <div
      ref={box}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          button.current?.focus()
        }
      }}
      onBlur={(event) => event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
    >
      <button ref={button} type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={buttonClassName}>
        {label}
      </button>
      {open && (
        <div className={clsx('absolute top-full z-40 mt-2 min-w-60 rounded-card border border-line bg-panel p-2 shadow-panel', align === 'right' ? 'right-0' : 'left-0')}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  )
}
