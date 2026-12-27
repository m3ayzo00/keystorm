import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CircleCheck, CircleX, ShoppingCart } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Cover } from '../components/product/Cover'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button } from '../components/ui/Button'
import { EmptyMessage, ErrorMessage } from '../components/ui/Message'
import { Notice } from '../components/ui/Notice'
import { Loading, Skeleton } from '../components/ui/Skeleton'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../hooks/useCart'
import { usePageTitle } from '../hooks/usePageTitle'
import { ApiError } from '../services/http'
import { shopping, type CheckoutInput } from '../services/shopping'
import type { Cart } from '../types/api'
import { buttonStyles } from '../utils/buttonStyles'
import { money } from '../utils/format'

export function CheckoutPage() {
  usePageTitle('Checkout')
  const { data: cart, error, refetch } = useCart()

  return (
    <div className="shell">
      <Breadcrumbs crumbs={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
      <h1 className="mb-6 text-3xl sm:text-4xl">Checkout</h1>
      {error ? (
        <ErrorMessage error={error} onRetry={refetch} />
      ) : !cart ? (
        <Loading label="Loading checkout">
          <Skeleton className="h-80 rounded-panel" />
        </Loading>
      ) : cart.items.length === 0 ? (
        <EmptyMessage
          icon={ShoppingCart}
          title="There is nothing to pay for"
          action={
            <Link to="/store" className={buttonStyles('action')}>
              Go to the store
            </Link>
          }
        >
          Add a product to your cart first.
        </EmptyMessage>
      ) : (
        <CheckoutForm cart={cart} />
      )}
    </div>
  )
}

const OUTCOMES = [
  { value: 'success', title: 'The payment works', text: 'You get an order and your demo keys.', icon: CircleCheck, color: 'text-mint' },
  { value: 'failure', title: 'The payment is declined', text: 'See what happens when a bank says no. Your cart stays as it is.', icon: CircleX, color: 'text-coral' },
] as const

function CheckoutForm({ cart }: { cart: Cart }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const client = useQueryClient()
  const [outcome, setOutcome] = useState<CheckoutInput['payment_outcome']>('success')

  /*
   * One key per attempt. If the connection drops we do not know whether the order exists, so the
   * next click sends the same key and the server answers with the first order instead of a second one.
   */
  const attempt = useRef<string>(null)

  const payment = useMutation({
    mutationFn: () => {
      attempt.current ??= crypto.randomUUID()
      return shopping.checkout({ idempotency_key: attempt.current, expected_total_cents: cart.total_cents, payment_outcome: outcome })
    },
    onSuccess: async (order) => {
      toast.success('Payment successful, order created')
      client.invalidateQueries({ queryKey: ['orders'] })
      // The stock went down, so what we remember about products is old.
      for (const key of ['offers', 'product', 'products', 'block']) client.invalidateQueries({ queryKey: [key] })
      await navigate(`/orders/${order.number}`, { replace: true, state: { justPaid: true } })
      client.invalidateQueries({ queryKey: ['cart'] })
    },
    onError: (error) => {
      if (!(error instanceof ApiError)) return
      if (error.status === 401) client.setQueryData(['user'], null)
      // A clear "no" from the server: this attempt is finished and the next one is new.
      if (error.status > 0 && error.status < 500) attempt.current = null
      if (error.status === 402) client.invalidateQueries({ queryKey: ['orders'] })
      if (error.status === 409) client.invalidateQueries({ queryKey: ['cart'] })
    },
  })

  return (
    <form
      className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]"
      onSubmit={(event) => {
        event.preventDefault()
        payment.mutate()
      }}
    >
      <div className="space-y-6">
        <section className="rounded-panel border border-line/50 bg-panel p-6">
          <h2 className="text-xl">Your account</h2>
          <p className="mt-2 text-muted">
            The order will be saved for <span className="font-semibold text-ink">{user?.name}</span> ({user?.email}).
          </p>
        </section>

        <fieldset className="min-w-0 rounded-panel border border-line/50 bg-panel p-6">
          <legend className="float-left w-full text-xl font-bold">Payment simulation</legend>
          <Notice className="clear-both mt-10">
            No real money is used. We never ask for a card number, so please do not type one anywhere. Choose what the pretend bank should answer.
          </Notice>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {OUTCOMES.map(({ value, title, text, icon: Icon, color }) => (
              <label key={value} className="flex cursor-pointer gap-3 rounded-card border border-line p-4 hover:border-violet has-checked:border-mint has-checked:bg-raised has-focus-visible:outline-3 has-focus-visible:outline-mint">
                <input type="radio" name="outcome" value={value} checked={outcome === value} onChange={() => setOutcome(value)} className="sr-only" />
                <Icon aria-hidden className={`size-6 shrink-0 ${color}`} />
                <span>
                  <span className="block font-bold">{title}</span>
                  <span className="mt-1 block text-sm text-muted">{text}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <section aria-label="Order summary" className="rounded-panel border border-line bg-panel p-6 lg:sticky lg:top-40">
        <h2 className="text-xl">Order summary</h2>
        <ul className="mt-4 max-h-80 space-y-4 overflow-y-auto border-b border-line/60 pb-5">
          {cart.items.map((line) => (
            <li key={line.id} className="grid grid-cols-[3rem_1fr_auto] gap-3 text-sm">
              <Cover src={line.product.cover_url} title={line.product.title} className="w-full rounded-md" />
              <div className="min-w-0">
                <p className="font-semibold">{line.product.title}</p>
                <p className="text-muted">
                  {line.quantity} × {money(line.unit_price_cents)}
                </p>
                <p className="text-muted">{line.seller.name}</p>
              </div>
              <p className="font-bold tabular-nums">{money(line.line_total_cents)}</p>
            </li>
          ))}
        </ul>
        <p className="flex items-baseline justify-between py-4 font-bold">
          Total <span className="text-3xl tabular-nums">{money(cart.total_cents)}</span>
        </p>
        {payment.error && (
          <Notice tone="error" className="mb-4" title={payment.error instanceof ApiError && payment.error.status === 402 ? 'Payment failed' : undefined}>
            {payment.error.message}
          </Notice>
        )}
        {cart.can_checkout ? (
          <Button type="submit" look="action" size="lg" className="w-full" loading={payment.isPending}>
            {payment.isPending ? 'Paying' : `Pay ${money(cart.total_cents)} (demo)`}
          </Button>
        ) : (
          <Notice tone="error">
            Something in your cart is no longer available.{' '}
            <Link to="/cart" className="font-bold underline">
              Check your cart
            </Link>
          </Notice>
        )}
      </section>
    </form>
  )
}
