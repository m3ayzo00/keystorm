import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { flushSync } from 'react-dom'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { AuthProvider } from '../context/AuthContext'
import { routes } from '../routes/routes'
import { createQueryClient } from '../services/queryClient'

/** Opens the complete app at an address, exactly as a visitor would. */
export function visit(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const client = createQueryClient()
  client.setDefaultOptions({ queries: { ...client.getDefaultOptions().queries, retry: false } })

  render(
    <QueryClientProvider client={client}>
      <AuthProvider>
        <RouterProvider router={router} flushSync={(update) => void flushSync(update)} />
      </AuthProvider>
    </QueryClientProvider>,
  )

  return { user: userEvent.setup(), address: () => router.state.location.pathname + router.state.location.search }
}
