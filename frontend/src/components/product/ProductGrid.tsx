import type { Product } from '../../types/api'
import { Loading, Skeleton } from '../ui/Skeleton'
import { ProductCard } from './ProductCard'

const grid = 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4'

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className={grid}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-line/40 bg-panel">
      <Skeleton className="aspect-2/3 rounded-none" />
      <div className="space-y-2.5 p-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-6 w-1/2" />
      </div>
    </div>
  )
}

export function ProductGridSkeleton() {
  return (
    <Loading label="Loading products" className={grid}>
      {Array.from({ length: 8 }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </Loading>
  )
}
