import type { CartItem, Order, OrderBuyer, OrderItem } from '../../types'
import type { CheckoutInput } from './validateCheckout'

export type NewOrder = Omit<Order, 'id'>

export function buyerFromCheckout(input: CheckoutInput): OrderBuyer {
  return {
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    province: input.province.trim(),
    city: input.city.trim(),
    postalCode: input.postalCode.replace(/\s/g, '').toUpperCase(),
    address: input.address.trim(),
  }
}

export function buildOrder(input: {
  userId: string
  items: CartItem[]
  total: number
  createdAt: string
  buyer: OrderBuyer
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
    buyer: input.buyer,
  }
}

export function toFirestoreOrder(order: NewOrder) {
  const { buyer, items, ...rest } = order

  return {
    ...rest,
    items: items.map((item, index) => (index === 0 && buyer ? { ...item, buyer } : item)),
  }
}
