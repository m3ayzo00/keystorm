import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'

export interface Crumb {
  label: string
  /** The last crumb is the current page and has no link. */
  to?: string
}

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="py-5 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {[{ label: 'Home', to: '/' }, ...crumbs].map(({ label, to }) => (
          <li key={label} className="flex min-w-0 items-center gap-1.5 [&:first-child>svg]:hidden">
            <ChevronRight aria-hidden className="size-3.5 shrink-0" />
            {to ? (
              <Link to={to} className="hover:text-ink hover:underline">
                {label}
              </Link>
            ) : (
              <span aria-current="page" className="truncate text-ink">
                {label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
