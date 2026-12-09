import { doc, onSnapshot, setDoc, type Unsubscribe } from 'firebase/firestore'
import { firebaseConfigError, getFirestoreDb } from '../../lib/firebase'
import { sanitizeSavedProducts, type SavedProduct } from './savedProducts'
import type { LibraryList } from './guestLibrary'

const collections: Record<LibraryList, string> = {
  recent: 'recent',
  favorites: 'favorites',
}

export function subscribeToSavedList(
  list: LibraryList,
  uid: string,
  onChange: (items: SavedProduct[]) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (firebaseConfigError) {
    onChange([])
    return () => {}
  }

  let database: ReturnType<typeof getFirestoreDb>
  try {
    database = getFirestoreDb()
  } catch {
    onChange([])
    return () => {}
  }

  return onSnapshot(
    doc(database, collections[list], uid),
    (snapshot) => {
      if (!snapshot.exists()) {
        onChange([])
        return
      }

      onChange(sanitizeSavedProducts(snapshot.data().items))
    },
    () => {
      onError(list === 'favorites' ? 'No pudimos leer tus favoritos.' : 'No pudimos leer tus vistos recientes.')
    },
  )
}

export async function saveSavedList(list: LibraryList, uid: string, items: SavedProduct[]): Promise<void> {
  if (firebaseConfigError) {
    return
  }

  let database: ReturnType<typeof getFirestoreDb>
  try {
    database = getFirestoreDb()
  } catch {
    return
  }

  await setDoc(doc(database, collections[list], uid), {
    items,
    updatedAt: new Date().toISOString(),
  })
}
