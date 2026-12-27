import clsx from 'clsx'
import { Search, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { useSuggestions } from '../../hooks/useCatalogue'
import { useDebounced } from '../../hooks/useDebounced'
import { money } from '../../utils/format'
import { Cover } from '../product/Cover'
import { Skeleton } from '../ui/Skeleton'

/**
 * The search field in the header. It follows the "combobox" pattern: the focus stays in the
 * field, the arrow keys move through the suggestions, Enter opens one and Escape closes the list.
 */
export function SearchBox() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const searched = pathname === '/search' ? (params.get('q') ?? '') : ''

  const [text, setText] = useState(searched)
  const [lastSearched, setLastSearched] = useState(searched)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const box = useRef<HTMLFormElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const listId = useId()

  // The address changed, for example with the Back button: show the matching word again.
  if (searched !== lastSearched) {
    setLastSearched(searched)
    setText(searched)
  }

  const typed = text.trim()
  const term = useDebounced(typed)
  const { data, isError, error } = useSuggestions(term)
  const isWaiting = typed !== term || (!data && !isError)
  const products = data?.data ?? []
  const showList = open && typed.length >= 2
  // The last option leads to all results.
  const optionCount = showList && products.length > 0 ? products.length + 1 : 0

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])

  const leave = (path: string) => {
    setOpen(false)
    setActive(-1)
    field.current?.blur()
    navigate(path)
  }
  const showAll = () => typed && leave(`/search?q=${encodeURIComponent(typed)}`)
  const openProduct = (slug: string) => {
    setText('')
    leave(`/product/${slug}`)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setOpen(false)
      setActive(-1)
    } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && optionCount > 0) {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      // -1 is the field itself, so the arrows go round through it.
      setActive((current) => ((current + 1 + step + optionCount + 1) % (optionCount + 1)) - 1)
    }
  }

  const option = 'flex w-full cursor-pointer items-center gap-3 rounded-control px-3 py-2 text-left'

  return (
    <form
      ref={box}
      role="search"
      className="relative w-full"
      onSubmit={(event) => {
        event.preventDefault()
        const chosen = products[active]
        if (chosen) openProduct(chosen.slug)
        else showAll()
      }}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
    >
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-violet-soft" />
      <input
        ref={field}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        role="combobox"
        aria-label="Search for games, gift cards and more"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 && active < optionCount ? `${listId}-${active}` : undefined}
        autoComplete="off"
        maxLength={100}
        placeholder="Search games, gift cards and more"
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className="h-12 w-full rounded-control border border-violet/50 bg-brand-deep pr-12 pl-12 text-ink placeholder:text-violet-soft/80 hover:border-violet-soft focus:border-mint focus:outline-none"
      />
      {text && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setText('')
            setActive(-1)
            field.current?.focus()
          }}
          className="absolute top-0.5 right-0.5 grid size-11 place-items-center rounded-control text-violet-soft hover:text-ink"
        >
          <X aria-hidden className="size-5" />
        </button>
      )}

      {showList && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 max-h-[70dvh] overflow-y-auto rounded-card border border-line bg-panel p-2 shadow-panel">
          {data?.meta.corrected && products.length > 0 && !isWaiting && <p className="px-3 py-1.5 text-sm text-muted">No exact match. Did you mean:</p>}
          <ul id={listId} role="listbox" aria-label="Suggestions" className={clsx(isWaiting && data && 'opacity-60')}>
            {products.map((product, index) => (
              <li
                key={product.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                onPointerMove={() => setActive(index)}
                // Keeps the focus in the field, so the list is still there when the click arrives.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => openProduct(product.slug)}
                className={clsx(option, index === active && 'bg-raised')}
              >
                <Cover src={product.cover_url} title="" className="w-9 rounded-md" />
                <span className="min-w-0 grow">
                  <span className="block truncate font-semibold">{product.title}</span>
                  <span className="block truncate text-xs text-muted">
                    {product.platform.name} · {product.region.name}
                  </span>
                </span>
                <span className="font-bold">{product.price_cents === null ? 'Sold out' : money(product.price_cents)}</span>
              </li>
            ))}
            {optionCount > 0 && (
              <li
                id={`${listId}-${products.length}`}
                role="option"
                aria-selected={active === products.length}
                onPointerMove={() => setActive(products.length)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={showAll}
                className={clsx(option, 'justify-center font-bold text-mint', active === products.length && 'bg-raised')}
              >
                Show all results for “{typed}”
              </li>
            )}
          </ul>
          <div role="status">
            {isWaiting && !data && (
              <div className="space-y-2 p-2">
                <span className="sr-only">Searching</span>
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            )}
            {!isWaiting && isError && <p className="p-3 text-coral">{error.message}</p>}
            {!isWaiting && !isError && products.length === 0 && <p className="p-3 text-muted">Nothing found for “{typed}”. Check the spelling or try another name.</p>}
          </div>
        </div>
      )}
    </form>
  )
}
