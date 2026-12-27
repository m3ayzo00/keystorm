import { ChevronDown, LogOut, Menu, Package, ShoppingCart, Tag, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../hooks/useCart'
import { usePlatforms } from '../../hooks/useCatalogue'
import { useLogout } from '../../hooks/useLogout'
import { buttonStyles } from '../../utils/buttonStyles'
import { count } from '../../utils/format'
import { DEALS_LINK, menuLink, STORE_LINKS } from '../../utils/navigation'
import { PlatformIcon } from '../product/PlatformIcon'
import { Skeleton } from '../ui/Skeleton'
import { Dropdown } from './Dropdown'
import { Logo } from './Logo'
import { MobileMenu } from './MobileMenu'
import { SearchBox } from './SearchBox'

const iconButton = 'relative grid size-11 place-items-center rounded-control hover:bg-white/10'

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 bg-brand shadow-lg shadow-page/50">
      <div className="shell grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 py-3 lg:gap-x-8">
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Open menu" onClick={() => setMenuOpen(true)} className={`${iconButton} -ml-2 lg:hidden`}>
            <Menu aria-hidden className="size-6" />
          </button>
          <Logo />
        </div>
        <div className="col-span-3 row-start-2 lg:col-span-1 lg:col-start-2 lg:row-start-1">
          <SearchBox />
        </div>
        <div className="col-start-3 row-start-1 flex items-center gap-1 sm:gap-3">
          <CartLink />
          <AccountLinks />
        </div>
      </div>
      <NavigationStrip />
      {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}
    </header>
  )
}

function CartLink() {
  const { data: cart } = useCart()
  const items = cart?.items_count ?? 0

  return (
    <Link to="/cart" aria-label={`Cart, ${count(items, 'item')}`} className={iconButton}>
      <ShoppingCart aria-hidden className="size-6" />
      {items > 0 && (
        <span className="absolute top-0 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-action px-1 text-xs font-bold text-dark">{items}</span>
      )}
    </Link>
  )
}

function AccountLinks() {
  const { user, isChecking } = useAuth()
  const logout = useLogout()

  if (isChecking) return <Skeleton className="size-11 sm:w-36" />

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link to="/login" className={buttonStyles('ghost', 'sm', 'text-ink!')}>
          Log in
        </Link>
        <Link to="/register" className={buttonStyles('outline', 'sm', 'max-sm:hidden')}>
          Register
        </Link>
      </div>
    )
  }

  return (
    <Dropdown
      align="right"
      buttonClassName="flex min-h-11 items-center gap-2 rounded-control px-2 font-semibold hover:bg-white/10"
      label={
        <>
          <UserRound aria-hidden className="size-6" />
          <span className="hidden max-w-32 truncate sm:block">{user.name}</span>
          <span className="sr-only sm:hidden">Account menu</span>
          <ChevronDown aria-hidden className="hidden size-4 sm:block" />
        </>
      }
    >
      {(close) => (
        <>
          <p className="truncate px-3 py-2 text-sm text-muted">{user.email}</p>
          <Link to="/account" onClick={close} className={menuLink}>
            <UserRound aria-hidden className="size-5 text-violet-soft" /> My account
          </Link>
          <Link to="/orders" onClick={close} className={menuLink}>
            <Package aria-hidden className="size-5 text-violet-soft" /> My orders
          </Link>
          <button
            type="button"
            onClick={() => {
              close()
              logout.mutate()
            }}
            className={menuLink}
          >
            <LogOut aria-hidden className="size-5 text-violet-soft" /> Log out
          </button>
        </>
      )}
    </Dropdown>
  )
}

function NavigationStrip() {
  const { data: platforms = [] } = usePlatforms()
  const link = 'flex min-h-12 items-center gap-2 px-4 font-semibold hover:bg-white/10'

  return (
    <div className="hidden bg-brand-deep lg:block">
      <nav aria-label="Main" className="shell flex items-center">
        <Dropdown
          buttonClassName={`${link} -ml-4`}
          label={
            <>
              Platforms <ChevronDown aria-hidden className="size-4" />
            </>
          }
        >
          {(close) =>
            platforms.map((platform) => (
              <Link key={platform.slug} to={`/store?platforms=${platform.slug}`} onClick={close} className={menuLink}>
                <PlatformIcon slug={platform.slug} className="size-5 text-violet-soft" />
                <span className="grow">{platform.name}</span>
                <span className="text-sm text-muted">{platform.products_count}</span>
              </Link>
            ))
          }
        </Dropdown>
        {STORE_LINKS.map(({ label, to }) => (
          <Link key={to} to={to} className={link}>
            {label}
          </Link>
        ))}
        <Link to={DEALS_LINK.to} className="ml-auto flex min-h-12 items-center gap-2 bg-mint px-5 font-bold text-dark hover:brightness-110">
          <Tag aria-hidden className="size-4" /> {DEALS_LINK.label}
        </Link>
      </nav>
    </div>
  )
}
