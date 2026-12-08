import { useEffect, useRef, useState, type Dispatch } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import type { Cart } from '../../../types'
import type { CartAction } from '../cartReducer'
import { clearGuestCart, readGuestCart, writeGuestCart } from '../guestCart'
import { mergeCartItems } from '../mergeCartItems'
import { saveUserCart, subscribeToUserCart } from '../services/cartRepository'

function sameItems(left: string, items: Cart['items']): boolean {
  return left === JSON.stringify(items)
}

export function useCartPersistence(cart: Cart, dispatch: Dispatch<CartAction>) {
  const { user, loading } = useAuth()
  const uid = loading ? undefined : (user?.uid ?? null)
  const [trackedUid, setTrackedUid] = useState<string | null | undefined>(undefined)
  const itemsRef = useRef(cart.items)
  const mergedUid = useRef<string | null>(null)
  const lastSaved = useRef('')
  const lastWriteAt = useRef('')

  itemsRef.current = cart.items

  if (uid !== undefined && trackedUid !== uid) {
    setTrackedUid(uid)
    if (uid === null) {
      mergedUid.current = null
      lastWriteAt.current = ''
      const guestItems = readGuestCart()
      lastSaved.current = JSON.stringify(guestItems)
      dispatch({ type: 'hydrate', items: guestItems })
    }
  }

  useEffect(() => {
    if (typeof trackedUid !== 'string') {
      return
    }

    let active = true

    const unsubscribe = subscribeToUserCart(
      trackedUid,
      (remote) => {
        if (!active) {
          return
        }

        if (mergedUid.current !== trackedUid) {
          const merged = mergeCartItems(itemsRef.current, remote.items)
          clearGuestCart()
          mergedUid.current = trackedUid
          lastSaved.current = JSON.stringify(merged)
          const updatedAt = new Date().toISOString()
          lastWriteAt.current = updatedAt
          itemsRef.current = merged
          dispatch({ type: 'hydrate', items: merged })
          if (!sameItems(JSON.stringify(remote.items), merged)) {
            void saveUserCart(trackedUid, merged, updatedAt)
          }
          return
        }

        if (remote.updatedAt < lastWriteAt.current) {
          return
        }

        const serialized = JSON.stringify(remote.items)
        if (serialized === lastSaved.current) {
          return
        }

        lastSaved.current = serialized
        lastWriteAt.current = remote.updatedAt
        itemsRef.current = remote.items
        dispatch({ type: 'hydrate', items: remote.items })
      },
      () => {
        // La pantalla sigue mostrando el carrito que ya tiene el contexto.
      },
    )

    return () => {
      active = false
      unsubscribe()
    }
  }, [dispatch, trackedUid])

  useEffect(() => {
    if (trackedUid !== null) {
      return
    }

    writeGuestCart(cart.items)
  }, [cart.items, trackedUid])

  useEffect(() => {
    if (typeof trackedUid !== 'string' || mergedUid.current !== trackedUid) {
      return
    }

    const serialized = JSON.stringify(cart.items)
    if (serialized !== JSON.stringify(itemsRef.current) || serialized === lastSaved.current) {
      return
    }

    const updatedAt = new Date().toISOString()
    lastSaved.current = serialized
    lastWriteAt.current = updatedAt
    itemsRef.current = cart.items
    void saveUserCart(trackedUid, cart.items, updatedAt)
  }, [cart.items, trackedUid])
}
