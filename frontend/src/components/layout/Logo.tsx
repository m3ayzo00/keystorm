import { Link } from 'react-router'

export function Logo() {
  return (
    <Link to="/" aria-label="Keystorm, home" className="flex shrink-0 items-center gap-2 rounded-control">
      <svg viewBox="0 0 48 48" aria-hidden className="size-9">
        <path d="M28 3 9 28h12l-4 17 22-26H26z" fill="var(--color-action)" />
      </svg>
      <span className="text-2xl font-extrabold tracking-tight">keystorm</span>
    </Link>
  )
}
