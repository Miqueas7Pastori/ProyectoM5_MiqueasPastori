import { addDoc, collection } from 'firebase/firestore'
import { firebaseConfigError, getFirestoreDb } from '../../../lib/firebase'
import type { NewOrder } from '../buildOrder'

export async function createOrder(order: NewOrder): Promise<string> {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError)
  }

  const database = getFirestoreDb()
  const created = await addDoc(collection(database, 'orders'), order)
  return created.id
}
