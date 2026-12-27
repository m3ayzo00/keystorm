import { HomeSection } from '../components/home/HomeSection'
import { CarouselSkeleton } from '../components/product/ProductCarousel'
import { ErrorMessage } from '../components/ui/Message'
import { Skeleton } from '../components/ui/Skeleton'
import { useHomepage } from '../hooks/useCatalogue'
import { usePageTitle } from '../hooks/usePageTitle'

export function HomePage() {
  usePageTitle()
  const { data: sections, error, refetch } = useHomepage()

  return (
    <div className="shell space-y-14 pt-6 sm:pt-8">
      <h1 className="sr-only">Keystorm, digital game keys from many sellers</h1>
      {error ? (
        <ErrorMessage error={error} onRetry={refetch} />
      ) : sections ? (
        sections.map((section) => <HomeSection key={section.block} section={section} />)
      ) : (
        <>
          <Skeleton className="h-72 sm:h-96" />
          <CarouselSkeleton />
        </>
      )}
    </div>
  )
}
