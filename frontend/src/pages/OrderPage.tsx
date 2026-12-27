import { PackageX } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'
import { DemoKey } from '../components/order/DemoKey'
import { OrderStatus } from '../components/order/OrderStatus'
import { Cover } from '../components/product/Cover'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { EmptyMessage, ErrorMessage } from '../components/ui/Message'
import { Notice } from '../components/ui/Notice'
import { Loading, Skeleton } from '../components/ui/Skeleton'
import { useOrder } from '../hooks/useOrders'
import { usePageTitle } from '../hooks/usePageTitle'
import { ApiError } from '../services/http'
import type { Order, OrderItem } from '../types/api'
import { buttonStyles } from '../utils/buttonStyles'
import { dateTime, money } from '../utils/format'

export function OrderPage() {
  const { number = '' } = useParams()
  usePageTitle(`Order ${number}`)
  const { data: order, error, refetch } = useOrder(number)
  const notFound = error instanceof ApiError && error.status === 404

  return (
    <div className="shell">
      <Breadcrumbs crumbs={[{ label: 'My orders', to: '/orders' }, { label: number }]} />
      {notFound ? (
        <EmptyMessage
          icon={PackageX}
          title="We cannot find this order"
          action={
            <Link to="/orders" className={buttonStyles('brand')}>
              See my orders
            </Link>
          }
        >
          Check the order number, or whether you used another account.
        </EmptyMessage>
      ) : error ? (
        <ErrorMessage error={error} onRetry={refetch} />
      ) : order ? (
        <OrderView order={order} />
      ) : (
        <Loading label="Loading your order">
          <Skeleton className="h-96 rounded-panel" />
        </Loading>
      )}
    </div>
  )
}

function OrderView({ order }: { order: Order }) {
  const justPaid = (useLocation().state as { justPaid?: boolean } | null)?.justPaid
  const isPaid = order.status === 'paid'

  return (
    <>
      {justPaid && isPaid && (
        <Notice tone="success" title="Thank you, your order is ready" className="mb-6">
          Your demo keys are below. You can always find them again under My orders.
        </Notice>
      )}
      {!isPaid && (
        <Notice tone="error" title="This payment was declined" className="mb-6">
          Nothing was paid and no keys were reserved. The products stayed in your cart, so you can{' '}
          <Link to="/checkout" className="font-bold underline">
            try again
          </Link>
          .
        </Notice>
      )}
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-3xl sm:text-4xl">Order {order.number}</h1>
        <OrderStatus status={order.status} />
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <ul className="space-y-4">
          {order.items.map((item) => (
            <OrderItemRow key={item.id} item={item} />
          ))}
        </ul>
        <section aria-label="Order details" className="rounded-panel border border-line bg-panel p-6">
          <h2 className="mb-4 text-xl">Details</h2>
          <dl className="space-y-3 text-sm">
            <Detail label="Date">{dateTime(order.created_at)}</Detail>
            <Detail label="Payment">Simulated, no real money</Detail>
            {order.payment && <Detail label="Reference">{order.payment.reference}</Detail>}
          </dl>
          <p className="mt-5 flex items-baseline justify-between border-t border-line/60 pt-4 font-bold">
            Total <span className="text-2xl tabular-nums">{money(order.total_cents)}</span>
          </p>
        </section>
      </div>
    </>
  )
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 text-right break-words">{children}</dd>
    </div>
  )
}

function OrderItemRow({ item }: { item: OrderItem }) {
  const keys = item.keys ?? []

  return (
    <li className="rounded-card border border-line/50 bg-panel p-4 sm:p-5">
      <div className="flex gap-4">
        <Cover src={item.cover_url} title={item.title} className="w-16 shrink-0 rounded-control" />
        <div className="min-w-0 grow">
          <h2 className="text-lg">
            {item.slug ? (
              <Link to={`/product/${item.slug}`} className="hover:underline">
                {item.title}
              </Link>
            ) : (
              item.title
            )}
          </h2>
          <p className="text-sm text-muted">
            {item.platform} · <span className="font-bold text-mint uppercase">{item.region}</span>
          </p>
          <p className="text-sm text-muted">Sold by {item.seller}</p>
        </div>
        <p className="shrink-0 text-right">
          <span className="block font-bold tabular-nums">{money(item.unit_price_cents * item.quantity)}</span>
          <span className="text-sm text-muted">
            {item.quantity} × {money(item.unit_price_cents)}
          </span>
        </p>
      </div>
      {keys.length > 0 && (
        <div className="mt-4">
          <ul className="space-y-2">
            {keys.map((code, index) => (
              <DemoKey key={code} code={code} position={index + 1} />
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">This is a fictional key for demonstration. It does not work on {item.platform} or anywhere else.</p>
        </div>
      )}
    </li>
  )
}
