import { ShoppingCart, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Cover } from '../components/product/Cover'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { EmptyMessage, ErrorMessage } from '../components/ui/Message'
import { QuantityStepper } from '../components/ui/QuantityStepper'
import { Loading, Skeleton } from '../components/ui/Skeleton'
import { useCart, useChangeQuantity, useRemoveFromCart } from '../hooks/useCart'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Cart, CartLine } from '../types/api'
import { buttonStyles } from '../utils/buttonStyles'
import { count, money } from '../utils/format'

export function CartPage() {
  usePageTitle('Cart')
  const { data: cart, error, refetch } = useCart()

  return (
    <div className="shell">
      <Breadcrumbs crumbs={[{ label: 'Cart' }]} />
      <h1 className="mb-6 text-3xl sm:text-4xl">Your cart</h1>
      {error ? (
        <ErrorMessage error={error} onRetry={refetch} />
      ) : !cart ? (
        <Loading label="Loading your cart" className="grid gap-8 lg:grid-cols-[1fr_22rem]">
          <Skeleton className="h-64 rounded-panel" />
          <Skeleton className="h-64 rounded-panel" />
        </Loading>
      ) : cart.items.length === 0 ? (
        <EmptyMessage
          icon={ShoppingCart}
          title="Your cart is empty"
          action={
            <Link to="/store" className={buttonStyles('action')}>
              Find something to play
            </Link>
          }
        >
          Products that you add will wait for you here.
        </EmptyMessage>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
          <ul className="space-y-4">
            {cart.items.map((line) => (
              <CartRow key={line.id} line={line} />
            ))}
          </ul>
          <Summary cart={cart} />
        </div>
      )}
    </div>
  )
}

function CartRow({ line }: { line: CartLine }) {
  const { product } = line
  const change = useChangeQuantity()
  const remove = useRemoveFromCart()
  const isBusy = change.isPending || remove.isPending

  return (
    <li className="grid grid-cols-[5rem_1fr] gap-x-4 gap-y-4 rounded-card border border-line/50 bg-panel p-4 sm:grid-cols-[6rem_1fr_auto] sm:gap-x-6">
      <Cover src={product.cover_url} title={product.title} className="w-full rounded-control" />
      <div className="min-w-0">
        <h2 className="text-base sm:text-lg">
          <Link to={`/product/${product.slug}`} className="hover:underline">
            {product.title}
          </Link>
        </h2>
        <p className="mt-1 text-sm text-muted">
          {product.platform} · <span className="font-bold text-mint uppercase">{product.region}</span>
        </p>
        <p className="mt-1 text-sm text-muted">Sold by {line.seller.name}</p>
        <p className="mt-1 text-sm text-muted">{money(line.unit_price_cents)} each</p>
        {line.problem && (
          <p role="alert" className="mt-2 text-sm font-semibold text-coral">
            {line.problem}
          </p>
        )}
      </div>
      <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:flex-col sm:items-end">
        <p aria-label={`Subtotal ${money(line.line_total_cents)}`} className="order-last text-xl font-bold tabular-nums sm:order-first">
          {money(line.line_total_cents)}
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={`Remove ${product.title}`}
            disabled={isBusy}
            onClick={() => remove.mutate({ itemId: line.id, title: product.title })}
            className="grid size-11 place-items-center rounded-control text-muted hover:bg-coral/10 hover:text-coral disabled:opacity-50"
          >
            <Trash2 aria-hidden className="size-5" />
          </button>
          <QuantityStepper value={line.quantity} max={line.max_quantity} label={product.title} disabled={isBusy} onChange={(quantity) => change.mutate({ itemId: line.id, quantity })} />
        </div>
        {line.quantity >= line.max_quantity && !line.problem && <p className="text-xs text-muted">This is the most you can buy</p>}
      </div>
    </li>
  )
}

function Summary({ cart }: { cart: Cart }) {
  return (
    <section aria-label="Summary" className="rounded-panel border border-line bg-panel p-6 lg:sticky lg:top-40">
      <h2 className="text-xl">Summary</h2>
      <dl className="mt-4 space-y-2 border-b border-line/60 pb-4">
        <div className="flex justify-between text-muted">
          <dt>{count(cart.items_count, 'item')}</dt>
          <dd>{money(cart.total_cents)}</dd>
        </div>
        <div className="flex justify-between text-muted">
          <dt>Digital delivery</dt>
          <dd className="text-mint">Free</dd>
        </div>
      </dl>
      <p className="flex items-baseline justify-between py-4 font-bold">
        Total <span className="text-3xl tabular-nums">{money(cart.total_cents)}</span>
      </p>
      {cart.can_checkout ? (
        <Link to="/checkout" className={buttonStyles('action', 'lg', 'w-full')}>
          Go to checkout
        </Link>
      ) : (
        <p className="text-sm text-coral">Fix the marked products before you go to checkout.</p>
      )}
      <Link to="/store" className={buttonStyles('ghost', 'md', 'mt-2 w-full')}>
        Continue shopping
      </Link>
    </section>
  )
}
