import { createContext, useCallback, useMemo, useReducer, type ReactNode } from 'react'
import type { CartItem } from '../../../types'
import { cartReducer, cartTotal } from '../cartReducer'
import { useCartPersistence } from '../hooks/useCartPersistence'

type CartContextValue = {
  items: CartItem[]
  unitCount: number
  total: number
  notice: string | null
  addItem: (item: CartItem) => void
  removeItem: (productId: string) => void
  setQuantity: (productId: string, quantity: number) => void
  clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

type CartProviderProps = {
  children: ReactNode
}

export function CartProvider({ children }: CartProviderProps) {
  const [cart, dispatch] = useReducer(cartReducer, { items: [], notice: null })
  useCartPersistence(cart, dispatch)

  const addItem = useCallback((item: CartItem) => {
    dispatch({ type: 'add', item })
  }, [])

  const removeItem = useCallback((productId: string) => {
    dispatch({ type: 'remove', productId })
  }, [])

  const setQuantity = useCallback((productId: string, quantity: number) => {
    dispatch({ type: 'setQuantity', productId, quantity })
  }, [])

  const clear = useCallback(() => {
    dispatch({ type: 'clear' })
  }, [])

  const value = useMemo<CartContextValue>(
    () => ({
      items: cart.items,
      unitCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
      total: cartTotal(cart),
      notice: cart.notice,
      addItem,
      removeItem,
      setQuantity,
      clear,
    }),
    [cart, addItem, removeItem, setQuantity, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
