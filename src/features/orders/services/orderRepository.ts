import { addDoc, collection, doc, updateDoc } from 'firebase/firestore'
import { firebaseConfigError, getFirestoreDb } from '../../../lib/firebase'
import type { OrderStatus } from '../../../types'
import type { NewOrder } from '../buildOrder'

export async function createOrder(order: NewOrder): Promise<string> {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError)
  }

  const database = getFirestoreDb()
  const created = await addDoc(collection(database, 'orders'), order)
  return created.id
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError)
  }

  await updateDoc(doc(getFirestoreDb(), 'orders', orderId), { status })
}
