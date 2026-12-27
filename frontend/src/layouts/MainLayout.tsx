import { Outlet, ScrollRestoration } from 'react-router'
import { Toaster } from 'sonner'
import { Footer } from '../components/layout/Footer'
import { Header } from '../components/layout/Header'

export function MainLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#content" className="sr-only z-50 rounded-control bg-action px-4 py-2 font-bold text-dark focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <p className="bg-dark px-4 py-1.5 text-center text-xs text-muted">Demo shop: payments are simulated and every key is fictional.</p>
      <Header />
      <main id="content" tabIndex={-1} className="grow outline-none">
        <Outlet />
      </main>
      <Footer />
      {/* Filter changes only change the part after "?", so the page should not jump for those. */}
      <ScrollRestoration />
      <Toaster
        theme="dark"
        position="top-right"
        duration={3000}
        // Below the header, and away from the pay and checkout buttons on a phone.
        offset={{ top: 168, right: 24 }}
        mobileOffset={{ top: 152 }}
        toastOptions={{
          classNames: {
            toast: 'bg-raised! border-line! text-ink! rounded-card! font-sans! shadow-panel!',
            success: '[&_svg]:text-mint',
            error: '[&_svg]:text-coral',
          },
        }}
      />
    </div>
  )
}
