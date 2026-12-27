import { Minus, Plus } from 'lucide-react'

interface Props {
  value: number
  max: number
  label: string
  disabled?: boolean
  onChange: (value: number) => void
}

const button = 'grid size-11 place-items-center text-violet-soft hover:text-ink disabled:cursor-not-allowed disabled:opacity-35'

export function QuantityStepper({ value, max, label, disabled = false, onChange }: Props) {
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center rounded-control border border-line bg-page">
      <button type="button" aria-label="One less" className={button} disabled={disabled || value <= 1} onClick={() => onChange(value - 1)}>
        <Minus aria-hidden className="size-4" />
      </button>
      <span aria-live="polite" className="min-w-7 text-center font-bold tabular-nums">
        {value}
      </span>
      <button type="button" aria-label="One more" className={button} disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>
        <Plus aria-hidden className="size-4" />
      </button>
    </div>
  )
}
