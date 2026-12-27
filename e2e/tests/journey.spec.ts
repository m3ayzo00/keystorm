import { expect, test } from '@playwright/test'
import { fillRegistration, newEmail } from './helpers'

test('a guest searches, compares, registers at checkout, pays and gets a key', async ({ page }) => {
  // 1. Open the homepage
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Best-selling games' })).toBeVisible()

  // 2. Search with a typing mistake
  await page.getByRole('combobox', { name: /Search/ }).fill('Minecrft')
  await page.getByRole('option', { name: /Minecraft/ }).first().click()

  // 3 and 4. Look at the product and choose an offer that is not the cheapest
  await expect(page.getByRole('heading', { level: 1, name: /Minecraft/ })).toBeVisible()
  const offer = page.getByRole('listitem').filter({ has: page.getByRole('button', { name: /^Add to cart from/ }), hasText: 'KeyNorth' })
  const price = (await offer.innerText()).match(/€[\d.]+/)![0]
  await offer.getByRole('button', { name: 'Add to cart from KeyNorth' }).click()
  await expect(page.getByText('is in your cart')).toBeVisible()

  // 5. The cart shows that offer, also after a refresh
  await page.getByRole('link', { name: 'Cart, 1 item' }).click()
  await page.reload()
  await expect(page.getByText('Sold by KeyNorth')).toBeVisible()
  await expect(page.getByLabel(`Subtotal ${price}`)).toBeVisible()

  // 6. Checkout asks for an account and then comes back
  await page.getByRole('link', { name: 'Go to checkout' }).click()
  await page.getByRole('link', { name: 'Create an account' }).click()
  const email = newEmail()
  await fillRegistration(page, email)
  await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible()

  // 7. A declined payment leaves the cart alone
  await page.getByText('The payment is declined').click()
  await page.getByRole('button', { name: `Pay ${price} (demo)` }).click()
  await expect(page.getByRole('alert')).toContainText('Payment failed')
  await expect(page.getByRole('link', { name: 'Cart, 1 item' })).toBeVisible()

  // 8. A successful payment gives an order with a demo key
  await page.getByText('The payment works').click()
  await page.getByRole('button', { name: `Pay ${price} (demo)` }).click()
  await expect(page.getByText('Thank you, your order is ready')).toBeVisible()
  await page.getByRole('button', { name: 'Show key 1' }).click()
  const key = await page.getByTestId('demo-key').innerText()
  expect(key).toMatch(/^DEMO(-[A-Z0-9]{5}){3}$/)
  await expect(page.getByRole('link', { name: 'Cart, 0 items' })).toBeVisible()

  // 9. Order history has both attempts
  await page.goto('/orders')
  await expect(page.getByText('Paid', { exact: true })).toBeVisible()
  await expect(page.getByText('Payment failed', { exact: true })).toBeVisible()

  // 10. After logging out and in again the key is still there
  await page.goto('/account')
  await page.getByRole('main').getByRole('button', { name: 'Log out' }).click()
  await expect(page.getByText('You are logged out')).toBeVisible()
  await page.goto('/orders')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill('demo-pass-1')
  await page.getByRole('main').getByRole('button', { name: 'Log in' }).click()
  await page.getByRole('listitem').filter({ hasText: 'Paid' }).getByRole('link').click()
  await page.getByRole('button', { name: 'Show key 1' }).click()
  await expect(page.getByTestId('demo-key')).toHaveText(key)
})
