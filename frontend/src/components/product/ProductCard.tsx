import { Link, useLocation } from 'react-router'
import type { Product } from '../../types/api'
import { Cover } from './Cover'
import { PlatformIcon } from './PlatformIcon'
import { Price } from './Price'

function availability(product: Product): string {
  if (product.stock === 0) return 'Not available now'
  return product.stock <= 5 ? `Only ${product.stock} left` : 'In stock'
}

export function ProductCard({ product }: { product: Product }) {
  const { pathname, search } = useLocation()

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line/50 bg-panel transition duration-200 hover:-translate-y-1 hover:border-violet hover:shadow-card">
      <div className="relative overflow-hidden">
        <Cover src={product.cover_url} title={product.title} className={`w-full transition duration-300 group-hover:scale-[1.03] ${product.stock === 0 ? 'grayscale' : ''}`} />
        <p className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-dark/90 px-2 py-1.5 text-xs font-semibold">
          <PlatformIcon slug={product.platform.slug} className="size-3.5" />
          {product.platform.name}
        </p>
      </div>
      <div className="flex grow flex-col gap-1 p-3 sm:p-4">
        <h3 className="line-clamp-2 min-h-[2.6em] text-sm leading-[1.3] sm:text-base">
          {/* The link covers the whole card. It remembers the store page, so "back" keeps the filters. */}
          <Link to={`/product/${product.slug}`} state={{ from: pathname + search }} className="after:absolute after:inset-0 after:rounded-card">
            {product.title}
          </Link>
        </h3>
        <p className="text-xs font-bold text-mint uppercase">{product.region.name}</p>
        <div className="mt-auto pt-2">
          <Price product={product} />
          <p className={`mt-1 text-xs ${product.stock > 5 ? 'text-muted' : 'text-action'}`}>{availability(product)}</p>
        </div>
      </div>
    </article>
  )
}
