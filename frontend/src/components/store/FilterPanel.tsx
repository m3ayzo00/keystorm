import { useState } from 'react'
import { useFilterOptions } from '../../hooks/useCatalogue'
import { inputStyles } from '../../utils/inputStyles'
import type { StoreFilters } from '../../utils/filters'
import { Button } from '../ui/Button'
import { ErrorMessage } from '../ui/Message'
import { Loading, Skeleton } from '../ui/Skeleton'

interface Props {
  filters: StoreFilters
  onChange: (change: Partial<StoreFilters>) => void
}

type ListFilter = 'platforms' | 'regions' | 'types'

export function FilterPanel({ filters, onChange }: Props) {
  const { data: options, error, refetch } = useFilterOptions()

  if (error) return <ErrorMessage error={error} onRetry={refetch} />
  if (!options) {
    return (
      <Loading label="Loading filters" className="space-y-4">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-9" />
        ))}
      </Loading>
    )
  }

  const toggle = (name: ListFilter, value: string) => {
    const selected = filters[name]
    onChange({ [name]: selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value] })
  }

  const group = (title: string, name: ListFilter, choices: { value: string; label: string; amount?: number }[]) => (
    <fieldset className="border-t border-line/50 pt-5">
      <legend className="float-left mb-2 w-full font-bold">{title}</legend>
      <div className="clear-both">
        {choices.map(({ value, label, amount }) => (
          <Checkbox key={value} label={label} amount={amount} checked={filters[name].includes(value)} onChange={() => toggle(name, value)} />
        ))}
      </div>
    </fieldset>
  )

  return (
    <div className="space-y-5">
      {/* The key resets the two fields when "Clear all" removes the price from the address. */}
      <PriceRange key={`${filters.minPrice}-${filters.maxPrice}`} filters={filters} onChange={onChange} />
      <Checkbox label="Hide sold out products" checked={filters.inStock} onChange={() => onChange({ inStock: !filters.inStock })} />
      {group('Platform', 'platforms', options.platforms.map((p) => ({ value: p.slug, label: p.name, amount: p.products_count })))}
      {group('Region', 'regions', options.regions.map((r) => ({ value: r.slug, label: r.name, amount: r.products_count })))}
      {group('Product type', 'types', options.types)}
    </div>
  )
}

function Checkbox({ label, amount, checked, onChange }: { label: string; amount?: number; checked: boolean; onChange: () => void }) {
  // The real state is in the address, which follows a moment later. This shows the tick right away.
  const [shown, setShown] = useState(checked)
  const [known, setKnown] = useState(checked)
  if (checked !== known) {
    setKnown(checked)
    setShown(checked)
  }

  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md text-muted hover:text-ink has-checked:text-ink">
      <input
        type="checkbox"
        checked={shown}
        onChange={() => {
          setShown(!shown)
          onChange()
        }}
        className="size-5 shrink-0 cursor-pointer accent-mint"
      />
      <span className="grow">{label}</span>
      {amount !== undefined && (
        <span aria-hidden className="text-sm text-muted">
          {amount}
        </span>
      )}
    </label>
  )
}

function PriceRange({ filters, onChange }: Props) {
  const [min, setMin] = useState(filters.minPrice ?? '')
  const [max, setMax] = useState(filters.maxPrice ?? '')
  const [error, setError] = useState('')

  const field = (label: string, value: string, set: (value: string) => void) => (
    <label className="min-w-0 text-sm text-muted">
      {label} (€)
      <input type="number" min={0} max={100000} step="0.01" inputMode="decimal" placeholder="Any" value={value} onChange={(e) => set(e.target.value)} className={`${inputStyles} mt-1`} />
    </label>
  )

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (Number(min) < 0 || Number(max) < 0) return setError('A price cannot be below zero.')
        if (min && max && Number(min) > Number(max)) return setError('The lowest price is above the highest price.')
        setError('')
        onChange({ minPrice: min || undefined, maxPrice: max || undefined })
      }}
    >
      <fieldset>
        <legend className="mb-2 font-bold">Price</legend>
        <div className="grid grid-cols-2 gap-3">
          {field('From', min, setMin)}
          {field('To', max, setMax)}
        </div>
        {error && (
          <p role="alert" className="mt-2 text-sm text-coral">
            {error}
          </p>
        )}
        <Button type="submit" look="outline" size="sm" className="mt-3 w-full">
          Apply price
        </Button>
      </fieldset>
    </form>
  )
}
