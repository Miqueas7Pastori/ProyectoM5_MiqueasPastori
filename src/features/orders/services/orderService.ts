import { FirebaseError } from 'firebase/app'
import { collection, doc, onSnapshot, query, type DocumentData, type Unsubscribe } from 'firebase/firestore'
import { firebaseConfigError, getFirestoreDb } from '../../../lib/firebase'
import type { Order, OrderItem, OrderStatus } from '../../../types'
import { adminOrdersQueryConstraints, ordersByDate, userOrdersQueryConstraints, type OrderStatusFilter } from '../orderQuery'

const orderStatuses: OrderStatus[] = ['pending', 'processing', 'completed', 'cancelled']

function isOrderStatus(value: unknown): value is OrderStatus {
  return orderStatuses.includes(value as OrderStatus)
}

function toOrderItem(value: unknown): OrderItem | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const item = value as Record<string, unknown>
  if (typeof item.productId !== 'string' || typeof item.name !== 'string') {
    return null
  }

  return {
    productId: item.productId,
    name: item.name,
    price: typeof item.price === 'number' ? item.price : 0,
    quantity: typeof item.quantity === 'number' ? item.quantity : 0,
  }
}

export function toOrder(id: string, data: DocumentData): Order {
  const items = Array.isArray(data.items) ? data.items.flatMap((item) => {
    const orderItem = toOrderItem(item)
    return orderItem ? [orderItem] : []
  }) : []

  return {
    id,
    userId: typeof data.userId === 'string' ? data.userId : '',
    items,
    total: typeof data.total === 'number' ? data.total : 0,
    status: isOrderStatus(data.status) ? data.status : 'pending',
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : '',
  }
}

function toOrdersError(error: unknown): string {
  if (error instanceof Error && error.message.includes('Firebase no está configurado')) {
    return 'No se pueden mostrar las órdenes hasta configurar Firebase.'
  }

  if (error instanceof FirebaseError && error.code === 'permission-denied') {
    return 'No pudimos leer tus órdenes.'
  }

  if (error instanceof FirebaseError && (error.code === 'unavailable' || error.code === 'deadline-exceeded')) {
    return 'No pudimos leer tus órdenes. Revisá tu conexión.'
  }

  return 'No pudimos leer tus órdenes.'
}

export function subscribeToUserOrders(
  userId: string,
  onChange: (orders: Order[]) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (firebaseConfigError) {
    onError('No se pueden mostrar las órdenes hasta configurar Firebase.')
    return () => {}
  }

  const uid = userId.trim()
  if (!uid) {
    onChange([])
    return () => {}
  }

  let database: ReturnType<typeof getFirestoreDb>
  try {
    database = getFirestoreDb()
  } catch (error) {
    onError(toOrdersError(error))
    return () => {}
  }

  return onSnapshot(
    query(collection(database, 'orders'), ...userOrdersQueryConstraints(uid)),
    (snapshot) => {
      onChange(ordersByDate(snapshot.docs.map((order) => toOrder(order.id, order.data()))))
    },
    (error) => {
      onError(toOrdersError(error))
    },
  )
}

function toAdminOrdersError(error: unknown): string {
  if (error instanceof Error && error.message.includes('Firebase no está configurado')) {
    return 'No se pueden mostrar las órdenes hasta configurar Firebase.'
  }

  if (error instanceof FirebaseError && error.code === 'permission-denied') {
    return 'No pudimos leer las órdenes. Solo administración puede verlas todas.'
  }

  if (error instanceof FirebaseError && (error.code === 'unavailable' || error.code === 'deadline-exceeded')) {
    return 'No pudimos leer las órdenes. Revisá tu conexión.'
  }

  return 'No pudimos leer las órdenes.'
}

export function subscribeToAdminOrders(
  status: OrderStatusFilter,
  onChange: (orders: Order[]) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (firebaseConfigError) {
    onError('No se pueden mostrar las órdenes hasta configurar Firebase.')
    return () => {}
  }

  let database: ReturnType<typeof getFirestoreDb>
  try {
    database = getFirestoreDb()
  } catch (error) {
    onError(toAdminOrdersError(error))
    return () => {}
  }

  return onSnapshot(
    query(collection(database, 'orders'), ...adminOrdersQueryConstraints(status)),
    (snapshot) => {
      onChange(ordersByDate(snapshot.docs.map((order) => toOrder(order.id, order.data()))))
    },
    (error) => {
      onError(toAdminOrdersError(error))
    },
  )
}

export function subscribeToOrder(
  orderId: string,
  onChange: (order: Order | null) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (firebaseConfigError) {
    onError('No se puede mostrar la orden hasta configurar Firebase.')
    return () => {}
  }

  const id = orderId.trim()
  if (!id) {
    onChange(null)
    return () => {}
  }

  let database: ReturnType<typeof getFirestoreDb>
  try {
    database = getFirestoreDb()
  } catch (error) {
    onError(toOrdersError(error))
    return () => {}
  }

  return onSnapshot(
    doc(database, 'orders', id),
    (snapshot) => {
      if (!snapshot.exists()) {
        onChange(null)
        return
      }

      onChange(toOrder(snapshot.id, snapshot.data()))
    },
    (error) => {
      if (error instanceof FirebaseError && (error.code === 'unavailable' || error.code === 'deadline-exceeded')) {
        onError('No pudimos abrir esa orden. Revisá tu conexión.')
        return
      }

      onError('No pudimos abrir esa orden.')
    },
  )
}
