import { buttonStyles } from '../utils/buttonStyles'

/** Shown when the page itself breaks. A normal link on purpose: it loads the whole shop again. */
export function CrashPage() {
  return (
    <main className="shell grid min-h-dvh place-content-center justify-items-center gap-4 text-center">
      <h1 className="text-3xl">Something broke on this page</h1>
      <p className="text-muted">Your cart and your orders are safe on our server.</p>
      <a href="/" className={buttonStyles('action')}>
        Reload the shop
      </a>
    </main>
  )
}
