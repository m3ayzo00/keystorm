import { ArrowRight } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Link } from 'react-router'
import { usePlatforms, useProductBlock } from '../../hooks/useCatalogue'
import type { HomepageBlock, HomepageSection } from '../../types/api'
import { count } from '../../utils/format'
import { PlatformIcon } from '../product/PlatformIcon'
import { CarouselSkeleton, ProductCarousel } from '../product/ProductCarousel'
import { ErrorMessage } from '../ui/Message'
import { Loading, Skeleton } from '../ui/Skeleton'
import { HeroBanners } from './HeroBanners'

/** Where "See all" leads. The products themselves come from the API. */
const seeAll: Partial<Record<HomepageBlock, string>> = {
  'best-sellers': '/store?sort=popularity',
  deals: '/store?sort=discount',
  trending: '/store?types=game&sort=popularity',
  'new-arrivals': '/store?sort=newest',
}

/** One block of the homepage. Which blocks exist, their order and their titles are stored in the database. */
export function HomeSection({ section }: { section: HomepageSection }) {
  if (section.block === 'banners') {
    return (
      <section aria-label={section.title}>
        <HeroBanners />
      </section>
    )
  }
  return section.block === 'platforms' ? <PlatformsSection section={section} /> : <ProductsSection section={section} />
}

function SectionFrame({ section, children }: { section: HomepageSection; children: ReactNode }) {
  const titleId = useId()
  const link = seeAll[section.block]

  return (
    <section aria-labelledby={titleId}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 id={titleId} className="text-2xl sm:text-3xl">
            {section.title}
          </h2>
          {section.subtitle && <p className="mt-1 text-muted">{section.subtitle}</p>}
        </div>
        {link && (
          <Link to={link} aria-label={`See all: ${section.title}`} className="flex min-h-11 shrink-0 items-center gap-1.5 font-semibold text-violet-soft hover:text-ink">
            See all <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

function ProductsSection({ section }: { section: HomepageSection }) {
  const { data: products, error, refetch } = useProductBlock(section.block)

  if (products?.length === 0) return null // an empty row is of no use to a customer

  return (
    <SectionFrame section={section}>
      {error ? <ErrorMessage error={error} onRetry={refetch} /> : products ? <ProductCarousel products={products} label={section.title} /> : <CarouselSkeleton />}
    </SectionFrame>
  )
}

function PlatformsSection({ section }: { section: HomepageSection }) {
  const { data: platforms, error, refetch } = usePlatforms()
  const grid = 'grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7'

  if (platforms?.length === 0) return null

  return (
    <SectionFrame section={section}>
      {error ? (
        <ErrorMessage error={error} onRetry={refetch} />
      ) : platforms ? (
        <ul className={grid}>
          {platforms.map((platform) => (
            <li key={platform.slug}>
              <Link
                to={`/store?platforms=${platform.slug}`}
                className="flex h-full flex-col items-center gap-2 rounded-card border border-line/50 bg-panel px-3 py-6 text-center transition-colors hover:border-violet hover:bg-raised"
              >
                <PlatformIcon slug={platform.slug} className="size-9 text-mint" />
                <span className="font-bold">{platform.name}</span>
                <span className="text-sm text-muted">{count(platform.products_count ?? 0, 'product')}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Loading label="Loading platforms" className={grid}>
          {Array.from({ length: 7 }, (_, index) => (
            <Skeleton key={index} className="h-36" />
          ))}
        </Loading>
      )}
    </SectionFrame>
  )
}
