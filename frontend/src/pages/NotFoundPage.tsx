import { Compass } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyMessage } from '../components/ui/Message'
import { usePageTitle } from '../hooks/usePageTitle'
import { buttonStyles } from '../utils/buttonStyles'

export function NotFoundPage() {
  usePageTitle('Page not found')

  return (
    <div className="shell py-16">
      <h1 className="sr-only">Page not found</h1>
      <EmptyMessage
        icon={Compass}
        title="This page does not exist"
        action={
          <>
            <Link to="/" className={buttonStyles('action')}>
              Go to the homepage
            </Link>
            <Link to="/store" className={buttonStyles('outline')}>
              Go to the store
            </Link>
          </>
        }
      >
        The link may be old, or there is a typing mistake in the address.
      </EmptyMessage>
    </div>
  )
}
