import type { Banner, FilterOptions, HomepageBlock, HomepageSection, Offer, Page, Platform, Product, ProductDetail, SearchResult } from '../types/api'
import type { StoreFilters } from '../utils/filters'
import { request } from './http'

interface Data<T> {
  data: T
}

const unwrap = <T>(response: Data<T>) => response.data

export const catalogue = {
  homepage: () => request<Data<HomepageSection[]>>('/homepage').then(unwrap),
  banners: () => request<Data<Banner[]>>('/banners').then(unwrap),
  platforms: () => request<Data<Platform[]>>('/platforms').then(unwrap),
  productBlock: (block: HomepageBlock) => request<Data<Product[]>>(`/${block}`).then(unwrap),

  filters: () => request<Data<FilterOptions>>('/filters').then(unwrap),
  browse: (filters: StoreFilters, signal?: AbortSignal) =>
    request<Page<Product>>('/products', {
      signal,
      query: {
        q: filters.q,
        platforms: filters.platforms.join(','),
        regions: filters.regions.join(','),
        types: filters.types.join(','),
        min_price: filters.minPrice,
        max_price: filters.maxPrice,
        in_stock: filters.inStock ? 1 : undefined,
        sort: filters.sort,
        page: filters.page > 1 ? filters.page : undefined,
      },
    }),
  suggest: (q: string, signal?: AbortSignal) => request<SearchResult>('/search', { query: { q, limit: 6 }, signal }),
  similar: (platform: string) => request<Page<Product>>('/products', { query: { platforms: platform, in_stock: 1, per_page: 11 } }).then(unwrap),

  product: (slug: string) => request<Data<ProductDetail>>(`/products/${encodeURIComponent(slug)}`).then(unwrap),
  offers: (slug: string) => request<Data<Offer[]>>(`/products/${encodeURIComponent(slug)}/offers`).then(unwrap),
}
