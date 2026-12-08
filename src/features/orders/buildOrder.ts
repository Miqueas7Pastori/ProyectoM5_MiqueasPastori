import type { CartItem, Order, OrderItem } from '../../types'

export type NewOrder = Omit<Order, 'id'>

export function buildOrder(input: {
  userId: string
  items: CartItem[]
  total: number
  createdAt: string
}): NewOrder {
  const itemsCopy: OrderItem[] = input.items.map((item) => ({
    productId: item.productId,
    name: item.name,
    price: item.price,
    quantity: item.quantity,
  }))

  return {
    userId: input.userId,
    items: itemsCopy,
    total: input.total,
    status: 'pending',
    createdAt: input.createdAt,
  }
}
