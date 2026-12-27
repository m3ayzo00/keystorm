import type { RouteObject } from 'react-router'
import { MainLayout } from '../layouts/MainLayout'
import { AboutPage } from '../pages/AboutPage'
import { CartPage } from '../pages/CartPage'
import { CrashPage } from '../pages/CrashPage'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { ProductPage } from '../pages/ProductPage'
import { SearchPage } from '../pages/SearchPage'
import { StorePage } from '../pages/StorePage'
import { GuestRoute, ProtectedRoute } from './guards'

// Pages behind the login are loaded only when somebody opens them, so the shop itself starts faster.
export const routes: RouteObject[] = [
  {
    element: <MainLayout />,
    errorElement: <CrashPage />,
    hydrateFallbackElement: <></>,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/store', element: <StorePage /> },
      { path: '/search', element: <SearchPage /> },
      { path: '/product/:slug', element: <ProductPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/about', element: <AboutPage /> },
      {
        element: <GuestRoute />,
        children: [
          { path: '/login', lazy: async () => ({ Component: (await import('../pages/LoginPage')).LoginPage }) },
          { path: '/register', lazy: async () => ({ Component: (await import('../pages/RegisterPage')).RegisterPage }) },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/checkout', lazy: async () => ({ Component: (await import('../pages/CheckoutPage')).CheckoutPage }) },
          { path: '/account', lazy: async () => ({ Component: (await import('../pages/AccountPage')).AccountPage }) },
          { path: '/orders', lazy: async () => ({ Component: (await import('../pages/OrdersPage')).OrdersPage }) },
          { path: '/orders/:number', lazy: async () => ({ Component: (await import('../pages/OrderPage')).OrderPage }) },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
