import clsx from 'clsx'
import { useId, type ComponentProps } from 'react'
import { inputStyles } from '../../utils/inputStyles'

interface Props extends ComponentProps<'input'> {
  label: string
  error?: string
  hint?: string
}

export function TextField({ label, error, hint, className, ...input }: Props) {
  const id = useId()
  const messageId = `${id}-message`

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input id={id} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? messageId : undefined} className={inputStyles} {...input} />
      {(error || hint) && (
        <p id={messageId} className={clsx('text-sm', error ? 'text-coral' : 'text-muted')}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}
