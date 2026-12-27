import { Navigate, useSearchParams } from 'react-router'
import { Catalogue } from '../components/store/Catalogue'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { usePageTitle } from '../hooks/usePageTitle'

export function SearchPage() {
  const term = useSearchParams()[0].get('q')?.trim()
  usePageTitle(term ? `Search: ${term}` : 'Search')

  // Nothing to search for: the store shows everything.
  if (!term) return <Navigate to="/store" replace />

  return (
    <div className="shell">
      <Breadcrumbs crumbs={[{ label: 'Store', to: '/store' }, { label: 'Search results' }]} />
      <Catalogue title={`Results for “${term}”`} />
    </div>
  )
}
