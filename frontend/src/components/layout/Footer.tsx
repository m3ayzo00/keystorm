import { Link } from 'react-router'
import { usePlatforms } from '../../hooks/useCatalogue'
import { STORE_LINKS } from '../../utils/navigation'
import { Logo } from './Logo'

const HELP_LINKS = [
  { label: 'About this project', to: '/about' },
  { label: 'How buying works', to: '/about#how-it-works' },
  { label: 'My account', to: '/account' },
  { label: 'My orders', to: '/orders' },
]

export function Footer() {
  const { data: platforms = [] } = usePlatforms()
  const columns = [
    { title: 'Shop', links: STORE_LINKS },
    { title: 'Platforms', links: platforms.map(({ name, slug }) => ({ label: name, to: `/store?platforms=${slug}` })) },
    { title: 'Help', links: HELP_LINKS },
  ]

  return (
    <footer className="mt-20 border-t border-line/50 bg-dark">
      <div className="shell grid gap-10 py-12 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs text-muted">Digital keys from many sellers, side by side.</p>
        </div>
        {columns.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="mb-2">{title}</h2>
            <ul>
              {links.map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className="inline-block py-1.5 text-muted hover:text-ink hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line/40">
        <p className="shell py-5 text-sm text-muted">
          Keystorm is a student project for an internship assignment. Payments are simulated, keys are demonstrations and nothing here can be bought for real. It is not connected to Eneba or to
          any game publisher or platform.
        </p>
      </div>
    </footer>
  )
}
