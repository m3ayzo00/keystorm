import { ChevronRight, Package } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { OrderStatus } from '../components/order/OrderStatus'
import { Cover } from '../components/product/Cover'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { EmptyMessage, ErrorMessage } from '../components/ui/Message'
import { Pagination } from '../components/ui/Pagination'
import { Loading, Skeleton } from '../components/ui/Skeleton'
import { useOrders } from '../hooks/useOrders'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Order } from '../types/api'
import { buttonStyles } from '../utils/buttonStyles'
import { count, dateTime, money } from '../utils/format'
import { readFilters } from '../utils/filters'

export function OrdersPage() {
  usePageTitle('My orders')
  const { page } = readFilters(useSearchParams()[0])
  const { data, error, refetch } = useOrders(page)

  return (
    <div className="shell">
      <Breadcrumbs crumbs={[{ label: 'My account', to: '/account' }, { label: 'My orders' }]} />
      <h1 className="mb-6 text-3xl sm:text-4xl">My orders</h1>
      {error ? (
        <ErrorMessage error={error} onRetry={refetch} />
      ) : !data ? (
        <Loading label="Loading your orders" className="space-y-4">
          {[1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-28 rounded-card" />
          ))}
        </Loading>
      ) : data.data.length === 0 ? (
        <EmptyMessage
          icon={Package}
          title={data.meta.total > 0 ? 'This page does not exist' : 'No orders yet'}
          action={
            <Link to={data.meta.total > 0 ? '/orders' : '/store'} className={buttonStyles('action')}>
              {data.meta.total > 0 ? 'Go to the first page' : 'Go to the store'}
            </Link>
          }
        >
          {data.meta.total === 0 && 'After you buy something, the order and its keys stay here.'}
        </EmptyMessage>
      ) : (
        <>
          <ul className="space-y-4">
            {data.data.map((order) => (
              <OrderRow key={order.number} order={order} />
            ))}
          </ul>
          <Pagination current={data.meta.current_page} last={data.meta.last_page} linkTo={(target) => `/orders?page=${target}`} />
        </>
      )}
    </div>
  )
}

function OrderRow({ order }: { order: Order }) {
  const keys = order.items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <li className="group relative flex items-center gap-4 rounded-card border border-line/50 bg-panel p-4 hover:border-violet sm:gap-6 sm:p-5">
      <div className="hidden shrink-0 gap-2 sm:flex">
        {order.items.slice(0, 3).map((item) => (
          <Cover key={item.id} src={item.cover_url} title={item.title} className="w-12 rounded-md" />
        ))}
      </div>
      <div className="min-w-0 grow">
        <h2 className="text-base">
          <Link to={`/orders/${order.number}`} className="after:absolute after:inset-0 after:rounded-card">
            Order {order.number}
          </Link>
        </h2>
        <p className="truncate text-sm text-muted">{order.items.map((item) => item.title).join(', ')}</p>
        <p className="text-sm text-muted">
          {dateTime(order.created_at)} · {count(keys, 'item')}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="text-lg font-bold tabular-nums">{money(order.total_cents)}</span>
        <OrderStatus status={order.status} />
      </div>
      <ChevronRight aria-hidden className="hidden size-5 text-muted group-hover:text-ink sm:block" />
    </li>
  )
}
