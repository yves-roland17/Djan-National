import { http } from '@/services/http'
import type { CreateOrderPayload, CreateOrderResponse, Order } from '@/types'

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const { data } = await http.post<CreateOrderResponse>('/orders', payload)
  const { order, whatsappLink } = data
  const items = order.items.map((item) => {
    const unitPrice = Number(item.unitPrice)
    return {
      productId: item.product.id,
      productName: item.product.name,
      quantity: item.quantity,
      unitPrice,
      subtotal: unitPrice * item.quantity,
    }
  })
  const subtotal = items.reduce((total, item) => total + item.subtotal, 0)

  return {
    id: order.id,
    reference: `#${String(order.id).slice(0, 8).toUpperCase()}`,
    subtotal,
    deliveryFee: null,
    total: Number(order.total),
    status: order.status,
    items,
    whatsappUrl: whatsappLink,
  }
}
