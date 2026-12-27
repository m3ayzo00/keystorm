import type { Cart, CartLine, Offer, Order, Product, ProductDetail, User } from '../types/api'

/** A tiny pretend shop with the same answers as the real API. */
export const makeProduct = (over: Partial<Product> = {}): Product => ({
  id: 1,
  slug: 'minecraft',
  title: 'Minecraft',
  type: { value: 'game', label: 'Game' },
  cover_url: '/media/covers/minecraft.webp',
  platform: { name: 'Steam', slug: 'steam' },
  region: { name: 'Global', slug: 'global', activation_note: 'Works in every country.' },
  price_cents: 1583,
  original_price_cents: 2999,
  discount_percent: 47,
  stock: 20,
  ...over,
})

export const products: Product[] = [
  makeProduct(),
  makeProduct({ id: 2, slug: 'forza', title: 'Forza Horizon 5', platform: { name: 'Xbox', slug: 'xbox' }, price_cents: 5090, stock: 3 }),
  makeProduct({ id: 3, slug: 'sold-out-game', title: 'Sold Out Game', price_cents: null, original_price_cents: null, discount_percent: null, stock: 0 }),
]

export const minecraft: ProductDetail = {
  ...products[0],
  description: 'Mine and craft.',
  languages: ['English', 'Lithuanian'],
  publisher: 'Mojang Studios',
  released_on: '2011-11-18',
  offers_count: 3,
}

export const offers: Offer[] = [
  { id: 11, price_cents: 1583, stock: 20, seller: { name: 'Second Save', rating: 7.9, sales_count: 870 } },
  { id: 12, price_cents: 1675, stock: 3, seller: { name: 'KeyNorth', rating: 9.8, sales_count: 98300 } },
  { id: 13, price_cents: 1500, stock: 0, seller: { name: 'Bitwise Games', rating: 9.3, sales_count: 40800 } },
]

export const ada: User = { name: 'Ada Player', email: 'ada@example.test', created_at: '2026-12-01T10:00:00Z' }

/** What the pretend server remembers during one test. */
export const shop = {
  user: null as User | null,
  lines: [] as { offerId: number; quantity: number }[],
  orders: [] as Order[],
  checkoutKeys: [] as string[],
}

export function resetShop() {
  Object.assign(shop, { user: null, lines: [], orders: [], checkoutKeys: [] })
}

export function cart(): Cart {
  const items = shop.lines.map(({ offerId, quantity }): CartLine => {
    const offer = offers.find((o) => o.id === offerId)!
    return {
      id: offerId,
      quantity,
      max_quantity: Math.min(5, offer.stock),
      unit_price_cents: offer.price_cents,
      line_total_cents: offer.price_cents * quantity,
      problem: null,
      seller: offer.seller,
      product: { slug: 'minecraft', title: 'Minecraft', cover_url: '/media/covers/minecraft.webp', platform: 'Steam', region: 'Global' },
    }
  })
  return {
    items,
    items_count: items.reduce((sum, item) => sum + item.quantity, 0),
    total_cents: items.reduce((sum, item) => sum + item.line_total_cents, 0),
    can_checkout: items.length > 0,
  }
}

export const makeOrder = (over: Partial<Order> = {}): Order => ({
  number: 'KS-TEST1',
  status: 'paid',
  total_cents: 1583,
  created_at: '2026-12-27T12:00:00Z',
  items: [
    {
      id: 1,
      title: 'Minecraft',
      platform: 'Steam',
      region: 'Global',
      seller: 'Second Save',
      unit_price_cents: 1583,
      quantity: 1,
      slug: 'minecraft',
      cover_url: '/media/covers/minecraft.webp',
      keys: ['DEMO-AAAAA-BBBBB-CCCCC'],
    },
  ],
  payment: { provider: 'simulator', status: 'succeeded', reference: 'SIM-1' },
  ...over,
})
