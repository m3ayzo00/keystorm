import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Product } from '../../types/api'
import { Loading } from '../ui/Skeleton'
import { ProductCard } from './ProductCard'
import { ProductCardSkeleton } from './ProductGrid'

const row = 'no-scrollbar -mx-1 flex snap-x scroll-px-1 gap-3 overflow-x-auto px-1 pt-1.5 pb-4 sm:gap-5'
const item = 'w-[10.5rem] shrink-0 snap-start sm:w-52'
const arrow =
  'absolute top-[38%] z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-line bg-raised shadow-card hover:bg-brand sm:grid'

/** A row that scrolls by touch, by keyboard and with the arrow buttons. */
export function ProductCarousel({ products, label }: { products: Product[]; label: string }) {
  const list = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  const measure = () => {
    const el = list.current
    if (el) setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
  }

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [products])

  const move = (direction: 1 | -1) => list.current?.scrollBy({ left: direction * list.current.clientWidth * 0.85, behavior: 'smooth' })

  return (
    <div className="relative">
      {!edges.start && (
        <button type="button" aria-label={`Previous products in ${label}`} onClick={() => move(-1)} className={`${arrow} -left-3 xl:-left-6`}>
          <ChevronLeft aria-hidden className="size-6" />
        </button>
      )}
      <ul ref={list} onScroll={measure} className={row}>
        {products.map((product) => (
          <li key={product.id} className={item}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
      {!edges.end && (
        <button type="button" aria-label={`More products in ${label}`} onClick={() => move(1)} className={`${arrow} -right-3 xl:-right-6`}>
          <ChevronRight aria-hidden className="size-6" />
        </button>
      )}
    </div>
  )
}

export function CarouselSkeleton() {
  return (
    <Loading label="Loading products" className="flex gap-3 overflow-hidden pt-1.5 pb-4 sm:gap-5">
      {Array.from({ length: 7 }, (_, index) => (
        <div key={index} className={item}>
          <ProductCardSkeleton />
        </div>
      ))}
    </Loading>
  )
}
