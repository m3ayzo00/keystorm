import { expect, type APIRequestContext, type Page } from '@playwright/test'

export const PASSWORD = 'demo-pass-1'
let counter = 0
export const newEmail = () => `player-${process.pid}-${Date.now()}-${counter++}@example.test`

export async function fillRegistration(page: Page, email: string) {
  await page.getByLabel('Name').fill('Ada Player')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await page.getByLabel('Repeat password').fill(PASSWORD)
  await page.getByRole('button', { name: 'Create account' }).click()
}

export async function register(page: Page, email = newEmail()) {
  await page.goto('/register')
  await fillRegistration(page, email)
  await expect(page.getByText('Your account is ready')).toBeVisible()
  return email
}

/** Adds the best offer to the cart from the product page. */
export async function addToCart(page: Page, slug: string) {
  await page.goto(`/product/${slug}`)
  await page.getByRole('region', { name: 'Best offer' }).getByRole('button', { name: 'Add to cart' }).click()
  await expect(page.getByText('is in your cart')).toBeVisible()
}

/** A customer who talks to the API directly, with the same cookies and token as a browser. */
export async function apiCustomer(request: APIRequestContext, baseURL: string) {
  const headers = async () => {
    const { cookies } = await request.storageState()
    const token = cookies.find((cookie) => cookie.name === 'XSRF-TOKEN')?.value ?? ''
    return { Accept: 'application/json', Origin: baseURL, 'X-XSRF-TOKEN': decodeURIComponent(token) }
  }
  await request.get('/sanctum/csrf-cookie')
  const post = async (path: string, data: object) => request.post(`/api${path}`, { headers: await headers(), data })
  const get = async (path: string) => request.get(`/api${path}`, { headers: await headers() })

  const response = await post('/register', { name: 'Api Player', email: newEmail(), password: PASSWORD, password_confirmation: PASSWORD })
  expect(response.status()).toBe(201)
  return { post, get }
}
