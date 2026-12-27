import { Catalogue } from '../components/store/Catalogue'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { usePageTitle } from '../hooks/usePageTitle'

export function StorePage() {
  usePageTitle('Store')

  return (
    <div className="shell">
      <Breadcrumbs crumbs={[{ label: 'Store' }]} />
      <Catalogue title="Store" />
    </div>
  )
}
