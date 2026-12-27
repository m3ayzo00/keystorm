import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, type ReactNode } from 'react'
import { account, type LoginInput, type RegisterInput } from '../services/account'
import type { User } from '../types/api'

interface Auth {
  user: User | null
  /** true until we know whether the visitor is logged in */
  isChecking: boolean
  /** The check itself failed, for example because the server is down */
  checkError: Error | null
  retryCheck: () => void
  login: (input: LoginInput) => Promise<User>
  register: (input: RegisterInput) => Promise<User>
  logout: () => Promise<void>
}

const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient()
  const { data: user = null, isPending, error, refetch } = useQuery({ queryKey: ['user'], queryFn: account.current, staleTime: 300_000 })

  /** Someone else is using the page now, so nothing personal from before may stay in memory. */
  const switchTo = (next: User | null) => {
    client.setQueryData(['user'], next)
    client.removeQueries({ queryKey: ['orders'] })
    client.removeQueries({ queryKey: ['order'] })
    return client.resetQueries({ queryKey: ['cart'] })
  }

  const auth: Auth = {
    user,
    isChecking: isPending,
    checkError: error,
    retryCheck: () => void refetch(),
    login: async (input) => {
      const next = await account.login(input)
      void switchTo(next)
      return next
    },
    register: async (input) => {
      const next = await account.register(input)
      void switchTo(next)
      return next
    },
    logout: async () => {
      await account.logout()
      void switchTo(null)
    },
  }

  return <AuthContext value={auth}>{children}</AuthContext>
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth needs an <AuthProvider> around it')
  return auth
}
