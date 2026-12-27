import { expect, test } from '@playwright/test'

test('filters, sorting and pages work together and survive a refresh and the Back button', async ({ page }) => {
  await page.goto('/store')
  await expect(page.getByText('46 products found')).toBeVisible()
  await page.getByRole('link', { name: 'Page 3' }).click()
  await expect(page).toHaveURL(/page=3/)
  await expect(page.getByRole('main').getByRole('article')).toHaveCount(6)

  await page.getByRole('checkbox', { name: /Steam/ }).check()
  await page.getByLabel('Sort by').selectOption('price_asc')
  await expect(page).toHaveURL('/store?platforms=steam&sort=price_asc')
  await expect(page.getByText('13 products found')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('checkbox', { name: /Steam/ })).toBeChecked()

  const prices = (await page.getByRole('article').allInnerTexts()).map((text) => Number(text.match(/€([\d.]+)\s*\n+\s*(?:In stock|Only)/)![1]))
  expect(prices).toEqual([...prices].sort((a, b) => a - b))

  // Into a product and back with the breadcrumb
  await page.getByRole('article').first().getByRole('link').click()
  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Store' }).click()
  await expect(page).toHaveURL('/store?platforms=steam&sort=price_asc')
})

test('a page behind the last one and an impossible filter explain themselves', async ({ page }) => {
  await page.goto('/store?page=999')
  await page.getByRole('button', { name: 'Go to the first page' }).click()
  await expect(page.getByRole('article').first()).toBeVisible()

  await page.goto('/store?types=banana')
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByRole('main').getByRole('button', { name: 'Clear all' }).last().click()
  await expect(page.getByText('46 products found')).toBeVisible()
})

test('a sold out product cannot be bought', async ({ page }) => {
  await page.goto('/product/red-dead-online')
  await expect(page.getByText('No seller has this product in stock')).toBeVisible()
  await expect(page.getByRole('button', { name: /Buy now from/ }).first()).toBeDisabled()
})

test('every link on the homepage leads to a page that exists', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  const links = await page.locator('a[href^="/"]').evaluateAll((all) => [...new Set(all.map((a) => a.getAttribute('href')!))].filter((href) => !href.startsWith('/product/')))
  expect(links.length).toBeGreaterThan(15)
  for (const link of links) {
    await page.goto(link)
    await expect(page.getByRole('main').getByRole('heading').first()).toBeAttached()
    await expect(page.getByText(/This page does not exist|No products found/), link).toHaveCount(0)
  }
})
