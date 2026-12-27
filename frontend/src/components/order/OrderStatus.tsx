import type { Order } from '../../types/api'

export function OrderStatus({ status }: { status: Order['status'] }) {
  return status === 'paid' ? (
    <span className="rounded-md bg-mint/15 px-2 py-1 text-sm font-bold text-mint">Paid</span>
  ) : (
    <span className="rounded-md bg-coral/15 px-2 py-1 text-sm font-bold text-coral">Payment failed</span>
  )
}
