import clsx from 'clsx'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { pageNumbers } from '../../utils/pageNumbers'

interface Props {
  current: number
  last: number
  /** The address of a page. Real links, so they can be opened in a new tab. */
  linkTo: (page: number) => string
}

const box = 'grid min-h-11 min-w-11 place-items-center rounded-control border px-3 font-semibold'

export function Pagination({ current, last, linkTo }: Props) {
  if (last <= 1) return null

  const step = (page: number, label: string, Icon: typeof ChevronLeft) =>
    page >= 1 && page <= last ? (
      <Link to={linkTo(page)} aria-label={label} className={clsx(box, 'border-line bg-panel hover:border-violet')}>
        <Icon aria-hidden className="size-5" />
      </Link>
    ) : (
      <span aria-hidden className={clsx(box, 'border-line/40 text-muted/40')}>
        <Icon className="size-5" />
      </span>
    )

  return (
    <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {step(current - 1, 'Previous page', ChevronLeft)}
      {pageNumbers(current, last).map((page, index) =>
        page === null ? (
          <span key={`gap-${index}`} aria-hidden className="px-1 text-muted">
            …
          </span>
        ) : (
          <Link
            key={page}
            to={linkTo(page)}
            aria-label={`Page ${page}`}
            aria-current={page === current ? 'page' : undefined}
            className={clsx(box, page === current ? 'border-mint bg-mint text-dark' : 'border-line bg-panel hover:border-violet')}
          >
            {page}
          </Link>
        ),
      )}
      {step(current + 1, 'Next page', ChevronRight)}
    </nav>
  )
}
