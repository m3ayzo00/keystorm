/**
 * After login we send people back to the page in ?next=. Only paths inside this shop are allowed,
 * otherwise a link could log someone in here and then send them to a fake website.
 */
export function safePath(target: string | null, fallback = '/'): string {
  if (!target?.startsWith('/')) return fallback
  const url = new URL(target, window.location.origin)
  return url.origin === window.location.origin ? url.pathname + url.search + url.hash : fallback
}
