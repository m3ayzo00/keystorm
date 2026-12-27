import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { catalogue } from '../services/catalogue'
import type { HomepageBlock } from '../types/api'
import type { StoreFilters } from '../utils/filters'

const TEN_MINUTES = 600_000

export const useHomepage = () => useQuery({ queryKey: ['homepage'], queryFn: catalogue.homepage })
export const useBanners = () => useQuery({ queryKey: ['banners'], queryFn: catalogue.banners })
export const usePlatforms = () => useQuery({ queryKey: ['platforms'], queryFn: catalogue.platforms, staleTime: TEN_MINUTES })
export const useProductBlock = (block: HomepageBlock) => useQuery({ queryKey: ['block', block], queryFn: () => catalogue.productBlock(block) })
export const useFilterOptions = () => useQuery({ queryKey: ['filters'], queryFn: catalogue.filters, staleTime: TEN_MINUTES })

export const useProducts = (filters: StoreFilters) =>
  useQuery({
    queryKey: ['products', filters],
    queryFn: ({ signal }) => catalogue.browse(filters, signal),
    placeholderData: keepPreviousData, // keep the old page visible while the next one loads
  })

export const useSuggestions = (term: string) =>
  useQuery({
    queryKey: ['suggestions', term],
    queryFn: ({ signal }) => catalogue.suggest(term, signal),
    enabled: term.length >= 2,
    placeholderData: keepPreviousData,
  })

export const useProduct = (slug: string) => useQuery({ queryKey: ['product', slug], queryFn: () => catalogue.product(slug) })
export const useOffers = (slug: string) => useQuery({ queryKey: ['offers', slug], queryFn: () => catalogue.offers(slug) })
export const useSimilar = (platform?: string) =>
  useQuery({ queryKey: ['similar', platform], queryFn: () => catalogue.similar(platform!), enabled: !!platform })
