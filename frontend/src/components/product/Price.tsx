import clsx from 'clsx'
import type { Product } from '../../types/api'
import { money } from '../../utils/format'

export function DiscountBadge({ percent }: { percent: number }) {
  return <span className="rounded-md bg-mint px-1.5 py-0.5 text-xs font-bold text-dark">-{percent}%</span>
}

/** "From", the old price, the discount and the price of the cheapest offer. */
export function Price({ product, large = false }: { product: Product; large?: boolean }) {
  if (product.price_cents === null) return <p className="font-bold text-coral">Sold out</p>

  const hasDiscount = product.original_price_cents !== null && !!product.discount_percent

  return (
    <div>
      <p className="flex min-h-5 flex-wrap items-center gap-1.5 text-sm text-muted">
        From
        {hasDiscount && (
          <>
            <s>
              <span className="sr-only">original price </span>
              {money(product.original_price_cents!)}
            </s>
            <DiscountBadge percent={product.discount_percent!} />
          </>
        )}
      </p>
      <p className={clsx('font-bold tabular-nums', large ? 'text-4xl' : 'text-xl')}>{money(product.price_cents)}</p>
    </div>
  )
}
