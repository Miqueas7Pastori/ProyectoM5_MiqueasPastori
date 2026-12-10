import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Product } from '../../../types'
import { useAuth } from '../../auth/hooks/useAuth'
import { clearGuestList, readGuestList, writeGuestList } from '../guestLibrary'
import { saveSavedList, subscribeToSavedList } from '../libraryRepository'
import {
  RECENT_LIMIT,
  mergeSavedProducts,
  rememberProduct,
  toSavedProduct,
  toggleSavedProduct,
  type SavedProduct,
} from '../savedProducts'

type LibraryContextValue = {
  recent: SavedProduct[]
  favorites: SavedProduct[]
  error: string | null
  isFavorite: (productId: string) => boolean
  toggleFavorite: (product: Product) => void
  remember: (product: Product) => void
  forget: (productId: string) => void
}

const LibraryContext = createContext<LibraryContextValue | null>(null)

function withoutProduct(items: SavedProduct[], productId: string): SavedProduct[] {
  if (!items.some((item) => item.productId === productId)) {
    return items
  }

  return items.filter((item) => item.productId !== productId)
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const uid = loading ? undefined : (user?.uid ?? null)
  const [recent, setRecent] = useState<SavedProduct[]>([])
  const [favorites, setFavorites] = useState<SavedProduct[]>([])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const readyRef = useRef(false)
  const lastRecent = useRef('')
  const lastFavorites = useRef('')
  readyRef.current = ready

  useEffect(() => {
    setReady(false)
    readyRef.current = false
    setError(null)

    if (uid === undefined) {
      return
    }

    if (uid === null) {
      const guestRecent = readGuestList('recent')
      const guestFavorites = readGuestList('favorites')
      lastRecent.current = JSON.stringify(guestRecent)
      lastFavorites.current = JSON.stringify(guestFavorites)
      setRecent(guestRecent)
      setFavorites(guestFavorites)
      setReady(true)
      return
    }

    let remoteRecent: SavedProduct[] | null = null
    let remoteFavorites: SavedProduct[] | null = null
    let open = true

    const publish = () => {
      if (!open || remoteRecent === null || remoteFavorites === null || readyRef.current) {
        return
      }

      const nextRecent = mergeSavedProducts(readGuestList('recent'), remoteRecent, RECENT_LIMIT)
      const nextFavorites = mergeSavedProducts(readGuestList('favorites'), remoteFavorites)
      clearGuestList('recent')
      clearGuestList('favorites')
      lastRecent.current = JSON.stringify(remoteRecent)
      lastFavorites.current = JSON.stringify(remoteFavorites)
      setRecent(nextRecent)
      setFavorites(nextFavorites)
      setReady(true)
    }

    const unsubRecent = subscribeToSavedList(
      'recent',
      uid,
      (items) => {
        if (readyRef.current) {
          lastRecent.current = JSON.stringify(items)
          setRecent(items)
          return
        }
        remoteRecent = items
        publish()
      },
      (message) => setError(message),
    )
    const unsubFavorites = subscribeToSavedList(
      'favorites',
      uid,
      (items) => {
        if (readyRef.current) {
          lastFavorites.current = JSON.stringify(items)
          setFavorites(items)
          return
        }
        remoteFavorites = items
        publish()
      },
      (message) => setError(message),
    )

    return () => {
      open = false
      unsubRecent()
      unsubFavorites()
    }
  }, [uid])

  useEffect(() => {
    if (!ready || uid === undefined) {
      return
    }

    const serialized = JSON.stringify(recent)
    if (serialized === lastRecent.current) {
      return
    }

    lastRecent.current = serialized
    if (uid === null) {
      writeGuestList('recent', recent)
      return
    }

    void saveSavedList('recent', uid, recent)
  }, [recent, ready, uid])

  useEffect(() => {
    if (!ready || uid === undefined) {
      return
    }

    const serialized = JSON.stringify(favorites)
    if (serialized === lastFavorites.current) {
      return
    }

    lastFavorites.current = serialized
    if (uid === null) {
      writeGuestList('favorites', favorites)
      return
    }

    void saveSavedList('favorites', uid, favorites)
  }, [favorites, ready, uid])

  const forget = useCallback((productId: string) => {
    setRecent((current) => withoutProduct(current, productId))
    setFavorites((current) => withoutProduct(current, productId))
  }, [])

  const value: LibraryContextValue = {
    recent,
    favorites,
    error,
    isFavorite: (productId) => favorites.some((item) => item.productId === productId),
    toggleFavorite: (product) => {
      setFavorites((current) => toggleSavedProduct(current, toSavedProduct(product)))
    },
    remember: (product) => {
      setRecent((current) => rememberProduct(current, toSavedProduct(product)))
    },
    forget,
  }

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
}

export function useLibrary(): LibraryContextValue {
  const value = useContext(LibraryContext)
  if (!value) {
    throw new Error('useLibrary tiene que usarse dentro de LibraryProvider')
  }

  return value
}
