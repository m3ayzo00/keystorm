import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'

export function useLogout() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: async () => {
      await navigate('/') // leave the protected page first
      await logout()
    },
    onSuccess: () => toast.success('You are logged out'),
    onError: (error) => toast.error(error.message),
  })
}
