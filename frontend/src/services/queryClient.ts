import { QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from './http'

export function createQueryClient(): QueryClient {
  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({
      // The login expired while the page was open: forget the user, protected pages then ask to log in.
      onError: (error) => {
        if (error instanceof ApiError && error.status === 401) client.setQueryData(['user'], null)
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Try again only if a second try could help: no connection or a server problem.
        retry: (failures, error) => failures < 2 && error instanceof ApiError && (error.status === 0 || error.status >= 500),
      },
    },
  })
  return client
}
