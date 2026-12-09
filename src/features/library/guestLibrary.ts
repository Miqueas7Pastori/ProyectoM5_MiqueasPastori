import { sanitizeSavedProducts, type SavedProduct } from './savedProducts'

const keys = {
  recent: 'patagonix.recent',
  favorites: 'patagonix.favorites',
} as const

export type LibraryList = keyof typeof keys

function storage(): Storage | null {
  try {
    return localStorage
  } catch {
    return null
  }
}

export function readGuestList(list: LibraryList): SavedProduct[] {
  const box = storage()
  if (!box) {
    return []
  }

  try {
    return sanitizeSavedProducts(JSON.parse(box.getItem(keys[list]) ?? '[]'))
  } catch {
    return []
  }
}

export function writeGuestList(list: LibraryList, items: SavedProduct[]): void {
  const box = storage()
  if (!box) {
    return
  }

  box.setItem(keys[list], JSON.stringify(items))
}

export function clearGuestList(list: LibraryList): void {
  storage()?.removeItem(keys[list])
}
