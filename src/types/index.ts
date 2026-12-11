export type UserRole = 'customer' | 'admin'

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled'

export interface User {
  uid: string
  email: string
  displayName: string
  role: UserRole
  createdAt: string
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  category: string
  imageUrl: string
  stock: number
  createdAt: string
  updatedAt: string
}

export interface CartItem {
  productId: string
  name: string
  price: number
  quantity: number
  stock: number
  imageUrl?: string
}

export interface Cart {
  items: CartItem[]
  notice: string | null
}

export interface OrderItem {
  productId: string
  name: string
  price: number
  quantity: number
}

export interface OrderBuyer {
  firstName: string
  lastName: string
  email: string
  phone: string
  province: string
  city: string
  postalCode: string
  address: string
}

export interface Order {
  id: string
  userId: string
  items: OrderItem[]
  total: number
  status: OrderStatus
  createdAt: string
  buyer?: OrderBuyer
}
