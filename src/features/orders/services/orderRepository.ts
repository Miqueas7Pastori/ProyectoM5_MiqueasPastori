import { addDoc, collection, deleteDoc, updateDoc } from 'firebase/firestore'
import { documentRef, firebaseConfigError, getFirestoreDb } from '../../../lib/firebase'
import type { OrderStatus } from '../../../types'
import { toFirestoreOrder, type NewOrder } from '../buildOrder'

export async function createOrder(order: NewOrder): Promise<string> {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError)
  }

  const database = getFirestoreDb()
  const created = await addDoc(collection(database, 'orders'), toFirestoreOrder(order))
  return created.id
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError)
  }

  await updateDoc(documentRef('orders', orderId), { status })
}

export async function deleteOrder(orderId: string): Promise<void> {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError)
  }

  await deleteDoc(documentRef('orders', orderId))
}
