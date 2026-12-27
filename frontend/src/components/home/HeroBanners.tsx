import clsx from 'clsx'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { useBanners } from '../../hooks/useCatalogue'
import type { Banner } from '../../types/api'
import { buttonStyles } from '../../utils/buttonStyles'
import { ErrorMessage } from '../ui/Message'
import { Loading, Skeleton } from '../ui/Skeleton'

const layout = 'grid grid-cols-3 gap-3 sm:gap-5 lg:h-[26rem] lg:grid-cols-[2.3fr_1fr_1fr_1fr]'
const mainSize = 'col-span-3 h-72 sm:h-96 lg:col-span-1 lg:h-full'
const tileSize = 'h-44 sm:h-64 lg:h-full'

/** The first banner is large, the others are tall tiles next to it. */
export function HeroBanners() {
  const { data: banners, error, refetch } = useBanners()

  if (error) return <ErrorMessage error={error} onRetry={refetch} />
  if (!banners) {
    return (
      <Loading label="Loading highlights" className={layout}>
        <Skeleton className={mainSize} />
        {[1, 2, 3].map((tile) => (
          <Skeleton key={tile} className={tileSize} />
        ))}
      </Loading>
    )
  }

  const [main, ...tiles] = banners
  if (!main) return null

  return (
    <div className={layout}>
      <BannerLink banner={main} main />
      {tiles.map((banner) => (
        <BannerLink key={banner.id} banner={banner} />
      ))}
    </div>
  )
}

function BannerLink({ banner, main = false }: { banner: Banner; main?: boolean }) {
  return (
    <Link
      to={banner.cta_url}
      className={clsx('group relative flex flex-col justify-end overflow-hidden rounded-panel border border-line/50 bg-brand-deep hover:border-violet', main ? mainSize : tileSize)}
    >
      <img src={banner.image_url} alt="" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-[1.04]" />
      <span className={clsx('absolute inset-0 to-transparent', main ? 'bg-linear-to-tr from-dark/90 via-dark/40' : 'bg-linear-to-t from-dark via-dark/40 to-60%')} />
      <span className={clsx('relative block', main ? 'p-6 sm:p-9' : 'p-3 sm:p-5')}>
        <span className={clsx('font-bold text-mint', main ? 'block text-base' : 'hidden text-sm sm:block')}>{banner.eyebrow}</span>
        <span className={clsx('mt-1 block leading-tight font-extrabold text-balance', main ? 'text-4xl sm:text-5xl' : 'text-sm sm:text-xl')}>{banner.title}</span>
        {main && (
          <>
            <span className="mt-3 block max-w-md text-lg text-ink/90">{banner.subtitle}</span>
            <span className={buttonStyles('action', 'lg', 'mt-5 group-hover:bg-action-hover')}>
              {banner.cta_label} <ArrowRight aria-hidden className="size-5" />
            </span>
          </>
        )}
        {!main && <span className="mt-2 hidden text-sm font-semibold text-violet-soft underline-offset-4 group-hover:underline sm:block">{banner.cta_label}</span>}
      </span>
    </Link>
  )
}
