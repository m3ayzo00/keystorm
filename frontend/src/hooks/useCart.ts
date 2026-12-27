import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { shopping } from '../services/shopping'
import type { Cart } from '../types/api'

export const useCart = () => useQuery({ queryKey: ['cart'], queryFn: shopping.cart })

/** Every cart change answers with the new cart, so the badge and totals update everywhere at once. */
function useCartChange<Input>(change: (input: Input) => Promise<Cart>, message?: (input: Input) => string) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: change,
    onSuccess: (cart, input) => {
      client.setQueryData(['cart'], cart)
      if (message) toast.success(message(input))
    },
    onError: (error) => {
      toast.error(error.message)
      // The stock was probably different from what the page showed.
      client.invalidateQueries({ queryKey: ['cart'] })
      client.invalidateQueries({ queryKey: ['offers'] })
    },
  })
}

export const useAddToCart = () =>
  useCartChange(
    ({ offerId }: { offerId: number; title: string }) => shopping.addItem(offerId),
    ({ title }) => `${title} is in your cart`,
  )

export const useChangeQuantity = () => useCartChange(({ itemId, quantity }: { itemId: number; quantity: number }) => shopping.changeQuantity(itemId, quantity))

export const useRemoveFromCart = () =>
  useCartChange(
    ({ itemId }: { itemId: number; title: string }) => shopping.removeItem(itemId),
    ({ title }) => `${title} was removed from your cart`,
  )
