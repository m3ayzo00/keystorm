/**
 * The store filters live in the web address, for example /store?platforms=steam,xbox&sort=price_asc.
 * That way the Back button, a refresh and a shared link all keep the same selection.
 */

export const SORT_OPTIONS = [
  { value: 'popularity', label: 'Most popular' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest first' },
  { value: 'discount', label: 'Biggest discount' },
] as const

export interface StoreFilters {
  q?: string
  platforms: string[]
  regions: string[]
  types: string[]
  minPrice?: string
  maxPrice?: string
  inStock: boolean
  sort?: string
  page: number
}

const list = (value: string | null) => value?.split(',').filter(Boolean) ?? []

export function readFilters(params: URLSearchParams): StoreFilters {
  const page = Number(params.get('page'))
  return {
    q: params.get('q')?.trim() || undefined,
    platforms: list(params.get('platforms')),
    regions: list(params.get('regions')),
    types: list(params.get('types')),
    minPrice: params.get('min_price') ?? undefined,
    maxPrice: params.get('max_price') ?? undefined,
    inStock: params.get('in_stock') === '1',
    sort: params.get('sort') ?? undefined,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

export function writeFilters(filters: StoreFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  if (filters.platforms.length) params.set('platforms', filters.platforms.join(','))
  if (filters.regions.length) params.set('regions', filters.regions.join(','))
  if (filters.types.length) params.set('types', filters.types.join(','))
  if (filters.minPrice) params.set('min_price', filters.minPrice)
  if (filters.maxPrice) params.set('max_price', filters.maxPrice)
  if (filters.inStock) params.set('in_stock', '1')
  if (filters.sort) params.set('sort', filters.sort)
  if (filters.page > 1) params.set('page', String(filters.page))
  return params
}

export const countActiveFilters = (f: StoreFilters) =>
  f.platforms.length + f.regions.length + f.types.length + (f.minPrice || f.maxPrice ? 1 : 0) + (f.inStock ? 1 : 0)
