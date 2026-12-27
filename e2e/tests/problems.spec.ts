import { expect, test } from '@playwright/test'
import { addToCart, apiCustomer, register } from './helpers'

test('four customers want the last keys at the same moment: no key is sold twice', async ({ playwright, baseURL }) => {
  const customers = await Promise.all(
    [1, 2, 3, 4].map(async () => apiCustomer(await playwright.request.newContext({ baseURL }), baseURL!)),
  )
  // The smallest stock in the shop, so the customers together want more than there is.
  const { data: product } = await (await customers[0].get('/products/hades-ii')).json()
  const { data: offers } = await (await customers[0].get(`/products/${product.slug}/offers`)).json()
  const offer = offers.filter((o: { stock: number }) => o.stock > 0).sort((a: { stock: number }, b: { stock: number }) => a.stock - b.stock)[0]
  const each = Math.min(5, offer.stock)
  for (const customer of customers) expect((await customer.post('/cart/items', { offer_id: offer.id, quantity: each })).status()).toBe(201)

  const results = await Promise.all(
    customers.map((customer) => customer.post('/checkout', { idempotency_key: crypto.randomUUID(), expected_total_cents: offer.price_cents * each, payment_outcome: 'success' })),
  )
  const winners = results.filter((r) => r.status() === 201)
  expect(winners).toHaveLength(Math.floor(offer.stock / each) > 4 ? 4 : Math.floor(offer.stock / each))
  expect(results.filter((r) => r.status() === 409)).toHaveLength(4 - winners.length)

  const keys = (await Promise.all(winners.map((r) => r.json()))).flatMap((order) => order.data.items[0].keys)
  expect(new Set(keys).size).toBe(keys.length)
})

test('the same payment sent five times at once creates one order', async ({ playwright, baseURL }) => {
  const customer = await apiCustomer(await playwright.request.newContext({ baseURL }), baseURL!)
  const { data: offers } = await (await customer.get('/products/starfield/offers')).json()
  const offer = offers.find((o: { stock: number }) => o.stock > 5)
  await customer.post('/cart/items', { offer_id: offer.id, quantity: 1 })

  const payment = { idempotency_key: crypto.randomUUID(), expected_total_cents: offer.price_cents, payment_outcome: 'success' }
  const results = await Promise.all([1, 2, 3, 4, 5].map(() => customer.post('/checkout', payment)))
  expect(results.map((r) => r.status()).sort()).toEqual([200, 200, 200, 200, 201])
  const numbers = await Promise.all(results.map(async (r) => (await r.json()).data.number))
  expect(new Set(numbers).size).toBe(1)
  expect((await (await customer.get('/orders')).json()).meta.total).toBe(1)
})

test('another customer cannot open my order', async ({ page, playwright, baseURL }) => {
  await register(page)
  await addToCart(page, 'stardew-valley')
  await page.goto('/checkout')
  await page.getByRole('button', { name: /^Pay/ }).click()
  await expect(page.getByText('your order is ready')).toBeVisible()
  const number = page.url().split('/').pop()

  const stranger = await apiCustomer(await playwright.request.newContext({ baseURL }), baseURL!)
  expect((await stranger.get(`/orders/${number}`)).status()).toBe(404)
})

test('a double click on Pay buys once', async ({ page }) => {
  await register(page)
  await addToCart(page, 'stardew-valley')
  await page.goto('/checkout')
  await page.getByRole('button', { name: /^Pay/ }).dblclick()
  await expect(page.getByText('your order is ready')).toBeVisible()
  await page.goto('/orders')
  await expect(page.getByRole('main').getByRole('listitem').filter({ hasText: 'Order KS-' })).toHaveCount(1)
})

test('an expired session at checkout asks to log in again', async ({ page, context }) => {
  await register(page)
  await addToCart(page, 'stardew-valley')
  await page.goto('/checkout')
  await expect(page.getByRole('button', { name: /^Pay/ })).toBeVisible()
  await context.clearCookies()
  await page.getByRole('button', { name: /^Pay/ }).click()
  await expect(page).toHaveURL('/login?next=%2Fcheckout')
})

test('a broken API shows a message and recovers with Try again', async ({ page }) => {
  let broken = true
  await page.route('**/api/products?**', (route) => (broken ? route.fulfill({ status: 500, body: 'oops' }) : route.fallback()))
  await page.goto('/store?platforms=steam')
  await expect(page.getByRole('alert')).toContainText('Something went wrong on our side', { timeout: 10_000 })
  broken = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByText('13 products found')).toBeVisible()
})

test('a slow connection shows loading shapes, a missing picture a neutral cover', async ({ page }) => {
  await page.route('**/api/products?**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500))
    await route.fallback()
  })
  await page.route('**/media/covers/**', (route) => route.fulfill({ status: 404 }))
  await page.goto('/store?platforms=xbox')
  await expect(page.getByText('Loading products')).toBeAttached()
  await expect(page.getByText('7 products found')).toBeVisible()
  await expect(page.locator('div[role=img][aria-label="Cover of Forza Horizon 5"]')).toBeVisible()
})
