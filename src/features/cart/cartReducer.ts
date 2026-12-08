import type { Cart, CartItem } from '../../types'

export type CartAction =
  | { type: 'add'; item: CartItem }
  | { type: 'remove'; productId: string }
  | { type: 'setQuantity'; productId: string; quantity: number }
  | { type: 'clear' }

function lineCents(item: CartItem): number {
  return Math.round(item.price * 100) * item.quantity
}

export function cartTotal(cart: Cart): number {
  const cents = cart.items.reduce((sum, item) => sum + lineCents(item), 0)
  return cents / 100
}

function withQuantity(item: CartItem, quantity: number): CartItem {
  return {
    productId: item.productId,
    name: item.name,
    price: item.price,
    quantity,
  }
}

export function cartReducer(state: Cart, action: CartAction): Cart {
  switch (action.type) {
    case 'add': {
      const incoming = action.item.quantity
      const current = state.items.find((item) => item.productId === action.item.productId)

      if (!current) {
        if (incoming < 1) {
          return state
        }

        return { items: [...state.items, withQuantity(action.item, incoming)] }
      }

      const quantity = current.quantity + incoming
      if (quantity < 1) {
        return { items: state.items.filter((item) => item.productId !== action.item.productId) }
      }

      return {
        items: state.items.map((item) =>
          item.productId === action.item.productId ? withQuantity(item, quantity) : item,
        ),
      }
    }
    case 'remove': {
      if (!state.items.some((item) => item.productId === action.productId)) {
        return state
      }

      return { items: state.items.filter((item) => item.productId !== action.productId) }
    }
    case 'setQuantity': {
      if (!state.items.some((item) => item.productId === action.productId)) {
        return state
      }

      if (action.quantity < 1) {
        return { items: state.items.filter((item) => item.productId !== action.productId) }
      }

      return {
        items: state.items.map((item) =>
          item.productId === action.productId ? withQuantity(item, action.quantity) : item,
        ),
      }
    }
    case 'clear':
      return state.items.length === 0 ? state : { items: [] }
    default: {
      const unreachable: never = action
      return unreachable
    }
  }
}
