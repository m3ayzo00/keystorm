import { LoaderCircle } from 'lucide-react'
import type { ComponentProps } from 'react'
import { buttonStyles, type ButtonLook, type ButtonSize } from '../../utils/buttonStyles'

interface Props extends ComponentProps<'button'> {
  look?: ButtonLook
  size?: ButtonSize
  loading?: boolean
}

export function Button({ look, size, loading = false, disabled, className, children, type = 'button', ...rest }: Props) {
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading} className={buttonStyles(look, size, className)} {...rest}>
      {loading && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
      {children}
    </button>
  )
}
