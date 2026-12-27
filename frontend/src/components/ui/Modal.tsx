import clsx from 'clsx'
import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  /** "side" fills the height on the right, for menus and filters on a phone. */
  shape?: 'center' | 'side'
}

/**
 * Built on the browser's own <dialog>. It keeps the keyboard focus inside, closes with Escape
 * and gives the focus back afterwards, so we do not need a library for that.
 */
export function Modal({ title, onClose, children, footer, shape = 'center' }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => event.target === dialog.current && onClose()}
      className={clsx(
        'bg-panel p-0 text-ink shadow-panel',
        shape === 'center'
          ? 'm-auto w-[min(32rem,calc(100vw-2rem))] rounded-panel border border-line'
          : 'my-0 mr-0 ml-auto h-dvh max-h-none w-[min(24rem,90vw)] max-w-none border-l border-line',
      )}
    >
      <div className={clsx('flex flex-col', shape === 'side' ? 'h-full' : 'max-h-[85dvh]')}>
        <div className="flex items-center justify-between gap-4 border-b border-line/60 px-5 py-3">
          <h2 id={titleId} className="text-lg">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 grid size-11 place-items-center rounded-control text-muted hover:bg-raised hover:text-ink">
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="grow overflow-y-auto p-5">{children}</div>
        {footer && <div className="border-t border-line/60 p-4">{footer}</div>}
      </div>
    </dialog>
  )
}
