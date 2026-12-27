import type { Cart, Order, Page } from '../types/api'
import { request } from './http'

export interface CheckoutInput {
  idempotency_key: string
  expected_total_cents: number
  payment_outcome: 'success' | 'failure'
}

const session = true

export const shopping = {
  cart: () => request<{ data: Cart }>('/cart', { session }).then((r) => r.data),
  addItem: (offerId: number, quantity = 1) =>
    request<{ data: Cart }>('/cart/items', { session, method: 'POST', body: { offer_id: offerId, quantity } }).then((r) => r.data),
  changeQuantity: (itemId: number, quantity: number) =>
    request<{ data: Cart }>(`/cart/items/${itemId}`, { session, method: 'PATCH', body: { quantity } }).then((r) => r.data),
  removeItem: (itemId: number) => request<{ data: Cart }>(`/cart/items/${itemId}`, { session, method: 'DELETE' }).then((r) => r.data),

  checkout: (input: CheckoutInput) => request<{ data: Order }>('/checkout', { session, method: 'POST', body: input }).then((r) => r.data),
  orders: (page: number) => request<Page<Order>>('/orders', { session, query: { page } }),
  order: (number: string) => request<{ data: Order }>(`/orders/${encodeURIComponent(number)}`, { session }).then((r) => r.data),
}
