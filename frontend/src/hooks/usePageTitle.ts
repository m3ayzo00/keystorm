import { useEffect } from 'react'

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Keystorm` : 'Keystorm | Game keys from many sellers'
  }, [title])
}
