import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'

export function useLogout() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: async () => {
      // Leave the protected page first. flushSync waits until the homepage is really on the screen,
      // otherwise the protected page could still notice the logout and send the visitor to the login page.
      await navigate('/', { flushSync: true })
      await logout()
    },
    onSuccess: () => toast.success('You are logged out'),
    onError: (error) => toast.error(error.message),
  })
}
