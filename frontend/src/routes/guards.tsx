import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router'
import { ErrorMessage } from '../components/ui/Message'
import { Loading, Skeleton } from '../components/ui/Skeleton'
import { useAuth } from '../context/AuthContext'
import { safePath } from '../utils/safePath'

function Checking() {
  return (
    <Loading label="Checking your account" className="shell py-16">
      <Skeleton className="h-80 rounded-panel" />
    </Loading>
  )
}

/**
 * Pages for customers. Guests go to the login page and come back afterwards.
 * This is only for convenience: the server checks every request for orders and keys itself.
 */
export function ProtectedRoute() {
  const { user, isChecking, checkError, retryCheck } = useAuth()
  const { pathname, search } = useLocation()

  if (isChecking) return <Checking />
  if (user) return <Outlet />
  if (checkError) {
    return (
      <div className="shell py-16">
        <ErrorMessage error={checkError} onRetry={retryCheck} />
      </div>
    )
  }
  return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />
}

/** Login and register. Someone who is logged in goes on to the page they wanted. */
export function GuestRoute() {
  const { user, isChecking } = useAuth()
  const [params] = useSearchParams()

  if (isChecking) return <Checking />
  return user ? <Navigate to={safePath(params.get('next'))} replace /> : <Outlet />
}
