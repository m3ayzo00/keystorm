import { ShoppingCart, Star, Store } from 'lucide-react'
import type { Offer, ProductDetail, Seller } from '../../types/api'
import { count, money, stockText } from '../../utils/format'
import { Button } from '../ui/Button'
import type { BuyActions } from '../../hooks/useBuy'

export function SellerRating({ seller }: { seller: Seller }) {
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted">
      <Star aria-hidden className="size-4 fill-action text-action" />
      <span className="font-bold text-ink">{seller.rating.toFixed(1)}</span>
      <span>out of 10</span>
      <span aria-hidden>·</span>
      <span>{count(seller.sales_count, 'sale')}</span>
    </p>
  )
}

export function OfferList({ product, offers, buy }: { product: ProductDetail; offers: Offer[]; buy: BuyActions }) {
  return (
    <ul className="space-y-3">
      {offers.map((offer) => {
        const soldOut = offer.stock === 0
        return (
          <li
            key={offer.id}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-4 rounded-card border border-line/50 bg-panel p-4 sm:grid-cols-[1fr_7rem_7rem_auto] sm:px-6"
          >
            <div className="flex min-w-0 items-center gap-4">
              <span className="hidden size-11 shrink-0 place-items-center rounded-full bg-raised text-violet-soft sm:grid">
                <Store aria-hidden className="size-5" />
              </span>
              <div className="min-w-0">
                <h3 className="truncate">{offer.seller.name}</h3>
                <SellerRating seller={offer.seller} />
              </div>
            </div>
            <p className={`hidden text-sm sm:block ${offer.stock > 5 ? 'text-muted' : 'text-action'}`}>{stockText(offer.stock)}</p>
            <p className="text-right text-2xl font-bold tabular-nums">
              {money(offer.price_cents)}
              <span className={`block text-xs font-normal sm:hidden ${offer.stock > 5 ? 'text-muted' : 'text-action'}`}>{stockText(offer.stock)}</span>
            </p>
            <div className="col-span-2 flex gap-2 sm:col-span-1">
              <Button look="action" className="grow" disabled={soldOut || buy.isBusy} aria-label={`Buy now from ${offer.seller.name}`} onClick={() => buy.buyNow(offer.id, product.title)}>
                {soldOut ? 'Sold out' : 'Buy now'}
              </Button>
              <Button look="outline" className="px-3.5!" disabled={soldOut || buy.isBusy} aria-label={`Add to cart from ${offer.seller.name}`} onClick={() => buy.addToCart(offer.id, product.title)}>
                <ShoppingCart aria-hidden className="size-5" />
              </Button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
