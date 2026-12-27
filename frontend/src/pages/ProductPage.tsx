import { Calendar, Globe, Languages, PackageX, ShieldCheck, ShoppingCart, Tag, Zap } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { Cover } from '../components/product/Cover'
import { OfferList, SellerRating } from '../components/product/OfferList'
import { PlatformIcon } from '../components/product/PlatformIcon'
import { DiscountBadge, Price } from '../components/product/Price'
import { ProductCarousel } from '../components/product/ProductCarousel'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button } from '../components/ui/Button'
import { EmptyMessage, ErrorMessage } from '../components/ui/Message'
import { Modal } from '../components/ui/Modal'
import { Loading, Skeleton } from '../components/ui/Skeleton'
import { useBuy, type BuyActions } from '../hooks/useBuy'
import { useOffers, useProduct, useSimilar } from '../hooks/useCatalogue'
import { usePageTitle } from '../hooks/usePageTitle'
import { ApiError } from '../services/http'
import type { Offer, ProductDetail } from '../types/api'
import { buttonStyles } from '../utils/buttonStyles'
import { count, date, money, stockText } from '../utils/format'

export function ProductPage() {
  const { slug = '' } = useParams()
  const { data: product, error, refetch } = useProduct(slug)
  usePageTitle(product?.title ?? 'Product')

  if (error instanceof ApiError && error.status === 404) {
    return (
      <div className="shell pt-10">
        <EmptyMessage
          icon={PackageX}
          title="We do not have this product"
          action={
            <Link to="/store" className={buttonStyles('brand')}>
              Go to the store
            </Link>
          }
        >
          It may have been removed, or the link is not complete.
        </EmptyMessage>
      </div>
    )
  }
  if (error) {
    return (
      <div className="shell pt-10">
        <ErrorMessage error={error} onRetry={refetch} />
      </div>
    )
  }

  return <div className="shell">{product ? <ProductView key={product.id} product={product} /> : <ProductSkeleton />}</div>
}

function ProductView({ product }: { product: ProductDetail }) {
  const { data: offers, error, refetch } = useOffers(product.slug)
  const { data: similar = [] } = useSimilar(product.platform.slug)
  const from = (useLocation().state as { from?: string } | null)?.from
  const buy = useBuy()

  // Coming from the store or the search results: go back there with the same filters.
  const back = from?.startsWith('/search') ? { label: 'Search results', to: from } : { label: 'Store', to: from?.startsWith('/store') ? from : '/store' }
  const others = similar.filter((other) => other.id !== product.id).slice(0, 10)

  return (
    <>
      <Breadcrumbs crumbs={[back, { label: product.title }]} />
      {/* On a phone: cover, name, best offer, details. On a wide screen the offer is a third column. */}
      <div className="grid items-start gap-x-10 gap-y-7 md:grid-cols-[16rem_1fr] md:grid-rows-[auto_auto_1fr] lg:grid-cols-[19rem_1fr_21rem] lg:grid-rows-[auto_1fr]">
        <Cover src={product.cover_url} title={product.title} eager className="mx-auto w-56 rounded-panel shadow-panel md:row-span-3 md:w-full lg:row-span-2" />
        <div className="min-w-0">
          <h1 className="text-3xl sm:text-4xl">{product.title}</h1>
          <p className="mt-2 text-muted">By {product.publisher}</p>
        </div>
        <div className="lg:row-span-2">
          <FeaturedOffer product={product} offer={offers?.find((offer) => offer.stock > 0)} loading={!offers && !error} buy={buy} />
        </div>
        <div className="min-w-0">
          <Facts product={product} />
          <section aria-labelledby="description" className="mt-8 border-t border-line/50 pt-6">
            <h2 id="description" className="mb-2 text-xl">
              About this {product.type.value === 'game' ? 'game' : 'product'}
            </h2>
            <p className="leading-7 whitespace-pre-line text-ink/90">{product.description}</p>
          </section>
        </div>
      </div>

      <section aria-labelledby="offers" className="mt-12">
        <h2 id="offers" className="mb-1 text-2xl">
          Compare offers
        </h2>
        <p className="mb-5 text-muted">{offers ? `${count(offers.length, 'seller')}, cheapest first` : 'Every seller sets their own price.'}</p>
        {error ? (
          <ErrorMessage error={error} onRetry={refetch} />
        ) : offers ? (
          <OfferList product={product} offers={offers} buy={buy} />
        ) : (
          <Loading label="Loading offers" className="space-y-3">
            {[1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-20 rounded-card" />
            ))}
          </Loading>
        )}
      </section>

      {others.length > 0 && (
        <section aria-labelledby="similar" className="mt-14">
          <h2 id="similar" className="mb-4 text-2xl">
            More for {product.platform.name}
          </h2>
          <ProductCarousel products={others} label={`More for ${product.platform.name}`} />
        </section>
      )}
    </>
  )
}

function Facts({ product }: { product: ProductDetail }) {
  const [regionOpen, setRegionOpen] = useState(false)

  return (
    <>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-5 min-[420px]:grid-cols-2">
        <Fact icon={<PlatformIcon slug={product.platform.slug} className="size-5" />} label="Works on">
          {product.platform.name}
        </Fact>
        <Fact icon={<Globe aria-hidden className="size-5" />} label="Region">
          {product.region.name}{' '}
          <button type="button" onClick={() => setRegionOpen(true)} className="font-normal text-violet-soft underline underline-offset-4 hover:text-ink">
            Can I use it?
          </button>
        </Fact>
        <Fact icon={<Tag aria-hidden className="size-5" />} label="Product type">
          {product.type.label}
        </Fact>
        <Fact icon={<Zap aria-hidden className="size-5" />} label="Delivery">
          Digital key, right after payment
        </Fact>
        <Fact icon={<Calendar aria-hidden className="size-5" />} label="Released">
          {date(product.released_on)}
        </Fact>
        <Fact icon={<Languages aria-hidden className="size-5" />} label="Languages">
          {product.languages.join(', ')}
        </Fact>
      </dl>
      {regionOpen && (
        <Modal title={`Region: ${product.region.name}`} onClose={() => setRegionOpen(false)}>
          <p className="leading-7">{product.region.activation_note}</p>
        </Modal>
      )}
    </>
  )
}

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-control bg-panel text-mint">{icon}</span>
      <div className="min-w-0">
        <dt className="text-sm text-muted">{label}</dt>
        <dd className="font-semibold">{children}</dd>
      </div>
    </div>
  )
}

function FeaturedOffer({ product, offer, loading, buy }: { product: ProductDetail; offer?: Offer; loading: boolean; buy: BuyActions }) {
  if (loading) return <Skeleton className="h-80 rounded-panel" />

  return (
    <section aria-label="Best offer" className="rounded-panel border border-line bg-panel p-6 shadow-panel">
      {offer ? (
        <>
          <div className="flex flex-wrap items-center gap-2 text-muted">
            <span className="font-bold text-ink">Best offer</span>
            {!!product.discount_percent && <DiscountBadge percent={product.discount_percent} />}
          </div>
          <p className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="text-4xl font-extrabold tabular-nums">{money(offer.price_cents)}</span>
            {product.original_price_cents !== null && !!product.discount_percent && (
              <s className="text-lg text-muted">
                <span className="sr-only">original price </span>
                {money(product.original_price_cents)}
              </s>
            )}
          </p>
          <p className="mt-4 text-sm text-muted">Sold by</p>
          <p className="font-bold">{offer.seller.name}</p>
          <SellerRating seller={offer.seller} />
          <p className={`mt-3 text-sm ${offer.stock > 5 ? 'text-mint' : 'text-action'}`}>{stockText(offer.stock)}</p>
          <div className="mt-5 grid gap-3">
            <Button look="action" size="lg" disabled={buy.isBusy} onClick={() => buy.buyNow(offer.id, product.title)}>
              Buy now
            </Button>
            <Button look="outline" size="lg" loading={buy.isBusy} onClick={() => buy.addToCart(offer.id, product.title)}>
              {!buy.isBusy && <ShoppingCart aria-hidden className="size-5" />} Add to cart
            </Button>
          </div>
          <p className="mt-5 flex gap-2 text-sm text-muted">
            <ShieldCheck aria-hidden className="size-5 shrink-0 text-mint" /> Simulated payment. You receive a fictional demo key.
          </p>
        </>
      ) : (
        <>
          <Price product={product} large />
          <p className="mt-3 text-muted">No seller has this product in stock at the moment.</p>
          <Link to={`/store?platforms=${product.platform.slug}&in_stock=1`} className={buttonStyles('outline', 'md', 'mt-5 w-full')}>
            See more for {product.platform.name}
          </Link>
        </>
      )}
    </section>
  )
}

function ProductSkeleton() {
  return (
    <Loading label="Loading product" className="mt-16 grid gap-10 md:grid-cols-[16rem_1fr] lg:grid-cols-[19rem_1fr_21rem]">
      <Skeleton className="mx-auto aspect-2/3 w-56 rounded-panel md:w-full" />
      <div className="space-y-5">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-48" />
      </div>
      <Skeleton className="h-80 rounded-panel md:col-span-2 lg:col-span-1" />
    </Loading>
  )
}
