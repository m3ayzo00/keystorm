import { useNavigate } from 'react-router'
import { useAddToCart } from './useCart'

export interface BuyActions {
  addToCart: (offerId: number, title: string) => void
  /** Adds the offer and goes straight to the cart. */
  buyNow: (offerId: number, title: string) => void
  isBusy: boolean
}

export function useBuy(): BuyActions {
  const navigate = useNavigate()
  const { mutate, isPending } = useAddToCart()

  return {
    addToCart: (offerId, title) => mutate({ offerId, title }),
    buyNow: (offerId, title) => mutate({ offerId, title }, { onSuccess: () => navigate('/cart') }),
    isBusy: isPending,
  }
}
