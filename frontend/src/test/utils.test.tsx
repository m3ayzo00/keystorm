import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Cover } from '../components/product/Cover'
import { readFilters, writeFilters } from '../utils/filters'
import { money } from '../utils/format'
import { pageNumbers } from '../utils/pageNumbers'
import { safePath } from '../utils/safePath'

describe('small helpers', () => {
  it('writes prices in euro', () => {
    expect(money(1583)).toBe('€15.83')
    expect(money(0)).toBe('€0.00')
  })

  it('reads the filters from the address and writes the same address back', () => {
    const address = 'q=mario&platforms=steam%2Cxbox&min_price=5&in_stock=1&sort=price_asc&page=2'
    expect(writeFilters(readFilters(new URLSearchParams(address))).toString()).toBe(address)
  })

  it.each(['0', '-3', 'abc', '1.5'])('treats page %s as page 1', (page) => {
    expect(readFilters(new URLSearchParams({ page })).page).toBe(1)
  })

  it.each([
    [1, 1, [1]],
    [1, 3, [1, 2, 3]],
    [5, 10, [1, null, 4, 5, 6, null, 10]],
    [10, 10, [1, null, 9, 10]],
    [4, 10, [1, 2, 3, 4, 5, null, 10]],
  ])('page %i of %i shows %j', (current, last, expected) => {
    expect(pageNumbers(current, last)).toEqual(expected)
  })

  it.each(['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', null])('does not follow %s after login', (target) => {
    expect(safePath(target)).toBe('/')
  })

  it('follows a path inside the shop', () => {
    expect(safePath('/orders?page=2')).toBe('/orders?page=2')
  })

  it('shows a neutral picture when a cover is missing', () => {
    render(<Cover src="/missing.webp" title="Portal" />)
    fireEvent.error(screen.getByRole('img'))
    const cover = screen.getByRole('img', { name: 'Cover of Portal' })
    expect(cover.tagName).toBe('DIV')
  })
})
