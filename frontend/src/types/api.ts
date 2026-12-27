/** The shapes the API sends. Prices are whole cents in euro. See docs/API.md. */

export interface Platform {
  name: string
  slug: string
  products_count?: number
}

export interface Region {
  name: string
  slug: string
  activation_note: string
  products_count?: number
}

export interface ProductTypeOption {
  value: string
  label: string
}

export interface Product {
  id: number
  slug: string
  title: string
  type: ProductTypeOption
  cover_url: string
  platform: Platform
  region: Region
  /** null when every offer is sold out */
  price_cents: number | null
  original_price_cents: number | null
  discount_percent: number | null
  stock: number
}

export interface ProductDetail extends Product {
  description: string
  languages: string[]
  publisher: string
  released_on: string
  offers_count: number
}

export interface Seller {
  name: string
  /** 0 to 10 */
  rating: number
  sales_count: number
}

export interface Offer {
  id: number
  price_cents: number
  stock: number
  seller: Seller
}

export interface FilterOptions {
  platforms: Platform[]
  regions: Region[]
  types: ProductTypeOption[]
}

export interface Page<T> {
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
    /** true when nothing matched exactly and similar names are shown instead */
    corrected?: boolean
  }
}

export interface SearchResult {
  data: Product[]
  meta: { corrected: boolean }
}

export type HomepageBlock = 'banners' | 'best-sellers' | 'deals' | 'trending' | 'platforms' | 'new-arrivals'

export interface HomepageSection {
  block: HomepageBlock
  title: string
  subtitle: string | null
}

export interface Banner {
  id: number
  eyebrow: string
  title: string
  subtitle: string
  cta_label: string
  cta_url: string
  image_url: string
}

export interface CartLine {
  id: number
  quantity: number
  max_quantity: number
  unit_price_cents: number
  line_total_cents: number
  /** A sentence for the customer, or null when everything is fine */
  problem: string | null
  seller: Seller
  product: { slug: string; title: string; cover_url: string; platform: string; region: string }
}

export interface Cart {
  items: CartLine[]
  items_count: number
  total_cents: number
  can_checkout: boolean
}

export interface User {
  name: string
  email: string
  created_at: string
}

export interface OrderItem {
  id: number
  title: string
  platform: string
  region: string
  seller: string
  unit_price_cents: number
  quantity: number
  slug: string | null
  cover_url: string | null
  /** Only on the order page, never in the order list */
  keys?: string[]
}

export interface Order {
  number: string
  status: 'paid' | 'payment_failed'
  total_cents: number
  created_at: string
  items: OrderItem[]
  payment: { provider: string; status: string; reference: string } | null
}
