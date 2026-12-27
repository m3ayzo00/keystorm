import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { addToCart, register } from './helpers'

const PAGES = ['/', '/store', '/search?q=mario', '/product/elden-ring', '/cart', '/login', '/register', '/about', '/nothing-here']

for (const path of PAGES) {
  test(`${path} fits the screen and has no accessibility errors`, async ({ page }) => {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await check(page)
    // The same page on a tablet
    await page.setViewportSize({ width: 820, height: 1180 })
    await check(page, false)
  })
}

test('customer pages fit the screen and have no accessibility errors', async ({ page }) => {
  await register(page)
  await addToCart(page, 'stardew-valley')
  for (const path of ['/cart', '/checkout', '/account']) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await check(page)
  }
  await page.goto('/checkout')
  await page.getByRole('button', { name: /^Pay/ }).click()
  await page.getByRole('button', { name: 'Show key 1' }).click()
  await check(page)
})

test('the menu or filter panel for small screens opens and works', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/store')
  await page.getByRole('button', { name: /^Filters/ }).click()
  const filters = page.getByRole('dialog', { name: 'Filters' })
  await filters.getByRole('checkbox', { name: /Nintendo/ }).check()
  await filters.getByRole('button', { name: 'Show 6 products' }).click()
  await expect(filters).toBeHidden()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await check(page)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

async function check(page: import('@playwright/test').Page, accessibility = true) {
  const tooWide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(tooWide, 'the page scrolls sideways').toBeLessThanOrEqual(0)
  if (!accessibility) return
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')}`)).toEqual([])
}
