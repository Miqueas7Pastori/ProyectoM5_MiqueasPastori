import { doc, onSnapshot, setDoc, type Unsubscribe } from 'firebase/firestore'
import { firebaseConfigError, getFirestoreDb } from '../../../lib/firebase'
import type { CartItem } from '../../../types'
import { sanitizeCartItems } from '../mergeCartItems'

export type StoredCart = {
  items: CartItem[]
  updatedAt: string
}

export function subscribeToUserCart(
  uid: string,
  onChange: (cart: StoredCart) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (firebaseConfigError) {
    return () => {}
  }

  let database: ReturnType<typeof getFirestoreDb>
  try {
    database = getFirestoreDb()
  } catch {
    return () => {}
  }

  return onSnapshot(
    doc(database, 'carts', uid),
    (snapshot) => {
      if (!snapshot.exists()) {
        onChange({ items: [], updatedAt: '' })
        return
      }

      const data = snapshot.data()
      onChange({
        items: sanitizeCartItems(data.items),
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
      })
    },
    () => {
      onError('No pudimos leer el carrito.')
    },
  )
}

export async function saveUserCart(uid: string, items: CartItem[], updatedAt: string): Promise<void> {
  if (firebaseConfigError) {
    return
  }

  let database: ReturnType<typeof getFirestoreDb>
  try {
    database = getFirestoreDb()
  } catch {
    return
  }

  await setDoc(doc(database, 'carts', uid), { items, updatedAt })
}
