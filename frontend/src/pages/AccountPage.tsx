import { LogOut, Package, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button } from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'
import { useLogout } from '../hooks/useLogout'
import { usePageTitle } from '../hooks/usePageTitle'
import { date } from '../utils/format'

const LINKS = [
  { to: '/orders', icon: Package, title: 'My orders', text: 'Everything you bought, with your demo keys.' },
  { to: '/cart', icon: ShoppingCart, title: 'My cart', text: 'Products that wait for checkout.' },
]

export function AccountPage() {
  usePageTitle('My account')
  const { user } = useAuth()
  const logout = useLogout()

  if (!user) return null // ProtectedRoute is already sending the visitor to the login page

  const facts = [
    ['Name', user.name],
    ['Email', user.email],
    ['Customer since', date(user.created_at)],
  ]

  return (
    <div className="shell">
      <Breadcrumbs crumbs={[{ label: 'My account' }]} />
      <h1 className="mb-6 text-3xl sm:text-4xl">My account</h1>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section aria-label="Profile" className="rounded-panel border border-line/50 bg-panel p-6">
          <h2 className="text-xl">Profile</h2>
          <dl className="mt-4 divide-y divide-line/40">
            {facts.map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-x-6 py-3">
                <dt className="text-muted">{label}</dt>
                <dd className="font-semibold break-all">{value}</dd>
              </div>
            ))}
          </dl>
          <Button look="danger" className="mt-5" loading={logout.isPending} onClick={() => logout.mutate()}>
            <LogOut aria-hidden className="size-4" /> Log out
          </Button>
        </section>
        <div className="grid gap-4">
          {LINKS.map(({ to, icon: Icon, title, text }) => (
            <Link key={to} to={to} className="flex items-center gap-5 rounded-panel border border-line/50 bg-panel p-6 hover:border-violet hover:bg-raised">
              <Icon aria-hidden className="size-8 shrink-0 text-mint" />
              <span>
                <span className="block text-lg font-bold">{title}</span>
                <span className="text-muted">{text}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
