import { http, HttpResponse, type DefaultBodyType } from 'msw'
import { setupServer } from 'msw/node'
import type { Product } from '../types/api'
import { ada, cart, makeOrder, minecraft, offers, products, shop } from './shop'

const ok = (data: DefaultBodyType, status = 200) => HttpResponse.json({ data } as DefaultBodyType, { status })
export const fail = (status: number, message: string, more = {}) => HttpResponse.json({ message, ...more }, { status })
const page = (data: Product[], over = {}) => HttpResponse.json({ data, meta: { current_page: 1, last_page: 1, per_page: 20, total: data.length, corrected: false, ...over } })

const block = (name: string, title: string) => ({ block: name, title, subtitle: null })

export const server = setupServer(
  http.get('/sanctum/csrf-cookie', () => new HttpResponse(null, { status: 204 })),
  http.get('/media/*', () => new HttpResponse(null)),

  http.get('/api/homepage', () => ok([block('banners', 'Highlights'), block('best-sellers', 'Best-selling games'), block('deals', 'Featured deals'), block('platforms', 'Popular platforms')])),
  http.get('/api/banners', () => ok([{ id: 1, eyebrow: 'Winter', title: 'Big worlds', subtitle: 'Small prices', cta_label: 'See all deals', cta_url: '/store?sort=discount', image_url: '/media/a.webp' }])),
  http.get('/api/best-sellers', () => ok(products)),
  http.get('/api/deals', () => ok([products[1]])),
  http.get('/api/platforms', () => ok([{ name: 'Steam', slug: 'steam', products_count: 2 }, { name: 'Xbox', slug: 'xbox', products_count: 1 }])),
  http.get('/api/filters', () =>
    ok({
      platforms: [{ name: 'Steam', slug: 'steam', products_count: 2 }, { name: 'Xbox', slug: 'xbox', products_count: 1 }],
      regions: [{ name: 'Global', slug: 'global', activation_note: '', products_count: 3 }],
      types: [{ value: 'game', label: 'Game' }],
    }),
  ),
  http.get('/api/products', ({ request }) => {
    const query = new URL(request.url).searchParams
    const platforms = query.get('platforms')?.split(',')
    const q = query.get('q')?.toLowerCase()
    return page(products.filter((p) => (!platforms || platforms.includes(p.platform.slug)) && (!q || p.title.toLowerCase().includes(q))))
  }),
  http.get('/api/search', ({ request }) => {
    const q = new URL(request.url).searchParams.get('q')!.toLowerCase()
    const typo = q === 'minecrft'
    const data = typo ? [products[0]] : products.filter((p) => p.title.toLowerCase().includes(q))
    return HttpResponse.json({ data, meta: { corrected: typo } })
  }),
  http.get('/api/products/minecraft', () => ok({ ...minecraft })),
  http.get('/api/products/minecraft/offers', () => ok(offers as unknown as DefaultBodyType)),
  http.get('/api/products/:slug', () => fail(404, 'Not found.')),
  http.get('/api/products/:slug/offers', () => fail(404, 'Not found.')),

  http.get('/api/cart', () => ok(cart() as unknown as DefaultBodyType)),
  http.post<never, { offer_id: number; quantity: number }>('/api/cart/items', async ({ request }) => {
    const { offer_id, quantity } = await request.json()
    shop.lines.push({ offerId: offer_id, quantity })
    return ok(cart() as unknown as DefaultBodyType, 201)
  }),
  http.patch<{ id: string }, { quantity: number }>('/api/cart/items/:id', async ({ params, request }) => {
    shop.lines.find((line) => line.offerId === Number(params.id))!.quantity = (await request.json()).quantity
    return ok(cart() as unknown as DefaultBodyType)
  }),
  http.delete('/api/cart/items/:id', ({ params }) => {
    shop.lines = shop.lines.filter((line) => line.offerId !== Number(params.id))
    return ok(cart() as unknown as DefaultBodyType)
  }),

  http.get('/api/user', () => ok(shop.user as unknown as DefaultBodyType)),
  http.post<never, { password: string }>('/api/login', async ({ request }) => {
    if ((await request.json()).password !== 'demo-pass-1') {
      return fail(422, 'The email or password is not correct.', { errors: { email: ['The email or password is not correct.'] } })
    }
    shop.user = ada
    return ok({ ...ada })
  }),
  http.post('/api/register', () => {
    shop.user = ada
    return ok({ ...ada }, 201)
  }),
  http.post('/api/logout', () => {
    shop.user = null
    return new HttpResponse(null, { status: 204 })
  }),

  http.post<never, { payment_outcome: string; idempotency_key: string }>('/api/checkout', async ({ request }) => {
    const { payment_outcome, idempotency_key } = await request.json()
    shop.checkoutKeys.push(idempotency_key)
    if (payment_outcome === 'failure') return fail(402, 'The simulated payment failed.')
    const order = makeOrder()
    shop.orders = [order]
    shop.lines = []
    return ok(order as unknown as DefaultBodyType, 201)
  }),
  http.get('/api/orders', () =>
    shop.user ? HttpResponse.json({ data: shop.orders, meta: { current_page: 1, last_page: 1, per_page: 10, total: shop.orders.length } }) : fail(401, 'Unauthenticated.'),
  ),
  http.get('/api/orders/:number', ({ params }) => {
    const order = shop.orders.find((o) => o.number === params.number)
    return order ? ok(order as unknown as DefaultBodyType) : fail(404, 'Not found.')
  }),
)
