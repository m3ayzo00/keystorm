/** The fixed links of the shop. Platforms and products always come from the API. */
export const STORE_LINKS = [
  { label: 'All products', to: '/store' },
  { label: 'Games', to: '/store?types=game' },
  { label: 'DLC', to: '/store?types=dlc' },
  { label: 'Gift cards', to: '/store?types=gift_card' },
  { label: 'Subscriptions', to: '/store?types=subscription' },
]

export const DEALS_LINK = { label: 'Winter deals', to: '/store?sort=discount' }

export const menuLink = 'flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left font-semibold hover:bg-raised'
