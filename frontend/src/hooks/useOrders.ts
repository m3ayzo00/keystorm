import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { shopping } from '../services/shopping'

export const useOrders = (page: number) => useQuery({ queryKey: ['orders', page], queryFn: () => shopping.orders(page), placeholderData: keepPreviousData })
export const useOrder = (number: string) => useQuery({ queryKey: ['order', number], queryFn: () => shopping.order(number) })
