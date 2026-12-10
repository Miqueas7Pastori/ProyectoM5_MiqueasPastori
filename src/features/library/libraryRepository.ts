import { onSnapshot, setDoc, type Unsubscribe } from 'firebase/firestore'
import { documentRef, firebaseConfigError } from '../../lib/firebase'
import { sanitizeSavedProducts, type SavedProduct } from './savedProducts'
import type { LibraryList } from './guestLibrary'

const collections: Record<LibraryList, string> = {
  recent: 'recent',
  favorites: 'favorites',
}

function getSavedListRef(list: LibraryList, uid: string) {
  return documentRef(collections[list], uid)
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

  try {
    getSavedListRef(list, uid)
  } catch {
    onChange([])
    return () => {}
  }

  return onSnapshot(
    getSavedListRef(list, uid),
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

  let reference
  try {
    reference = getSavedListRef(list, uid)
  } catch {
    return
  }

  await setDoc(reference, {
    items,
    updatedAt: new Date().toISOString(),
  })
}
