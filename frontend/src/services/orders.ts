import { http } from '@/services/http'
import type { CreateOrderPayload, Order } from '@/types'

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const { data } = await http.post<Order>('/orders', payload)
  return data
}
