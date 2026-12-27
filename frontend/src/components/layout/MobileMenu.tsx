import { Tag } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { usePlatforms } from '../../hooks/useCatalogue'
import { useLogout } from '../../hooks/useLogout'
import { DEALS_LINK, menuLink, STORE_LINKS } from '../../utils/navigation'
import { PlatformIcon } from '../product/PlatformIcon'
import { Modal } from '../ui/Modal'

const heading = 'px-3 pt-5 pb-1 text-sm font-semibold text-muted'

export function MobileMenu({ onClose }: { onClose: () => void }) {
  const { user } = useAuth()
  const { data: platforms = [] } = usePlatforms()
  const logout = useLogout()

  const link = (to: string, label: string) => (
    <Link key={to} to={to} onClick={onClose} className={menuLink}>
      {label}
    </Link>
  )

  return (
    <Modal title="Menu" shape="side" onClose={onClose}>
      <nav aria-label="Menu" className="-mx-2 -mt-2">
        <Link to={DEALS_LINK.to} onClick={onClose} className="flex min-h-11 items-center gap-3 rounded-control bg-mint px-3 font-bold text-dark">
          <Tag aria-hidden className="size-5" /> {DEALS_LINK.label}
        </Link>
        <p className={heading}>Shop</p>
        {STORE_LINKS.map(({ to, label }) => link(to, label))}
        {platforms.length > 0 && <p className={heading}>Platforms</p>}
        {platforms.map((platform) => (
          <Link key={platform.slug} to={`/store?platforms=${platform.slug}`} onClick={onClose} className={menuLink}>
            <PlatformIcon slug={platform.slug} className="size-5 text-violet-soft" /> {platform.name}
          </Link>
        ))}
        <p className={heading}>{user ? user.name : 'Account'}</p>
        {user ? (
          <>
            {link('/account', 'My account')}
            {link('/orders', 'My orders')}
            <button
              type="button"
              className={menuLink}
              onClick={() => {
                onClose()
                logout.mutate()
              }}
            >
              Log out
            </button>
          </>
        ) : (
          <>
            {link('/login', 'Log in')}
            {link('/register', 'Register')}
          </>
        )}
      </nav>
    </Modal>
  )
}
