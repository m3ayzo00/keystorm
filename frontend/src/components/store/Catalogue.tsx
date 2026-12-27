import clsx from 'clsx'
import { SearchX, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { useProducts } from '../../hooks/useCatalogue'
import { buttonStyles } from '../../utils/buttonStyles'
import { countActiveFilters, readFilters, SORT_OPTIONS, writeFilters, type StoreFilters } from '../../utils/filters'
import { count } from '../../utils/format'
import { ProductGrid, ProductGridSkeleton } from '../product/ProductGrid'
import { Button } from '../ui/Button'
import { EmptyMessage, ErrorMessage } from '../ui/Message'
import { Modal } from '../ui/Modal'
import { Pagination } from '../ui/Pagination'
import { FilterPanel } from './FilterPanel'

/** Filters, sorting, products and pages. The store and the search results both use it. */
export function Catalogue({ title }: { title: string }) {
  const { pathname } = useLocation()
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filters = readFilters(params)
  const { data, error, refetch, isPlaceholderData } = useProducts(filters)

  // Any new filter starts again at page 1. The page would otherwise often not exist any more.
  const change = (part: Partial<StoreFilters>) => setParams(writeFilters({ ...filters, page: 1, ...part }), { preventScrollReset: true })
  const clearAll = () => setParams(writeFilters({ q: filters.q, sort: filters.sort, platforms: [], regions: [], types: [], inStock: false, page: 1 }), { preventScrollReset: true })

  const active = countActiveFilters(filters)
  const total = data?.meta.total
  const clearButton = active > 0 && (
    <Button look="action" size="sm" onClick={clearAll}>
      Clear all
    </Button>
  )

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">{title}</h1>
          <p role="status" className="mt-1.5 min-h-6 text-muted">
            {total !== undefined && !error && `${count(total, 'product')} found`}
          </p>
        </div>
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <Button look="outline" className="grow lg:hidden" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal aria-hidden className="size-4" /> Filters{active > 0 && ` (${active})`}
          </Button>
          <label className="flex grow items-center gap-3 text-sm text-muted">
            <span className="hidden whitespace-nowrap sm:inline">Sort by</span>
            <select
              aria-label="Sort by"
              value={filters.sort ?? (filters.q ? 'relevance' : 'popularity')}
              onChange={(event) => change({ sort: event.target.value })}
              className="min-h-11 w-full rounded-control border border-line bg-panel px-3 text-base text-ink hover:border-violet"
            >
              {filters.q && <option value="relevance">Best match</option>}
              {SORT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[17rem_1fr]">
        <aside aria-label="Filters" className="hidden rounded-panel border border-line/50 bg-panel/70 p-5 lg:block">
          <div className="mb-4 flex min-h-9 items-center justify-between">
            <h2 className="text-lg">Filters</h2>
            {clearButton}
          </div>
          <FilterPanel filters={filters} onChange={change} />
        </aside>

        <div>
          {data?.meta.corrected && data.data.length > 0 && (
            <p className="mb-5 rounded-card border border-violet/40 bg-violet/10 px-4 py-3">There is no exact match for “{filters.q}”. These names are close to it.</p>
          )}
          {error ? (
            <ErrorMessage error={error} onRetry={refetch} action={clearButton} />
          ) : !data ? (
            <ProductGridSkeleton />
          ) : data.data.length > 0 ? (
            <div aria-busy={isPlaceholderData} className={clsx('transition-opacity', isPlaceholderData && 'opacity-50')}>
              <ProductGrid products={data.data} />
              <Pagination current={data.meta.current_page} last={data.meta.last_page} linkTo={(page) => `${pathname}?${writeFilters({ ...filters, page })}`} />
            </div>
          ) : data.meta.total > 0 ? (
            <EmptyMessage icon={SearchX} title="This page does not exist" action={<Button onClick={() => change({ page: 1 })}>Go to the first page</Button>}>
              There are only {count(data.meta.last_page, 'page')} of products.
            </EmptyMessage>
          ) : (
            <EmptyMessage icon={SearchX} title="No products found" action={clearButton}>
              {active > 0 ? 'Try fewer filters or a wider price range.' : 'Check the spelling, or search for a shorter part of the name.'}
            </EmptyMessage>
          )}
        </div>
      </div>

      {filtersOpen && (
        <Modal
          title="Filters"
          shape="side"
          onClose={() => setFiltersOpen(false)}
          footer={
            <div className="flex gap-3">
              {clearButton}
              <button type="button" onClick={() => setFiltersOpen(false)} className={buttonStyles('brand', 'md', 'grow')}>
                Show {total !== undefined && count(total, 'product')}
              </button>
            </div>
          }
        >
          <FilterPanel filters={filters} onChange={change} />
        </Modal>
      )}
    </>
  )
}
