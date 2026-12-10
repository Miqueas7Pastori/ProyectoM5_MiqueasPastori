import type { Cart, CartItem } from '../../types'

export type CartAction =
  | { type: 'add'; item: CartItem }
  | { type: 'remove'; productId: string }
  | { type: 'setQuantity'; productId: string; quantity: number }
  | { type: 'clear' }
  | { type: 'hydrate'; items: CartItem[] }

function lineCents(item: CartItem): number {
  return Math.round(item.price * 100) * item.quantity
}

export function lineTotal(item: CartItem): number {
  return lineCents(item) / 100
}

export function cartTotal(cart: Cart): number {
  const cents = cart.items.reduce((sum, item) => sum + lineCents(item), 0)
  return cents / 100
}

function withQuantity(item: CartItem, quantity: number, stock = item.stock): CartItem {
  return {
    productId: item.productId,
    name: item.name,
    price: item.price,
    quantity,
    stock,
    ...(item.imageUrl ? { imageUrl: item.imageUrl } : {}),
  }
}

function limitNotice(name: string, stock: number, quantity: number): string | null {
  if (quantity <= stock) {
    return null
  }

  if (stock <= 0) {
    return `No hay stock de ${name}.`
  }

  return `Solo hay ${stock} unidades de ${name}.`
}

function accept(items: CartItem[]): Cart {
  return { items, notice: null }
}

function reject(state: Cart, notice: string): Cart {
  return { items: state.items, notice }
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

        const notice = limitNotice(action.item.name, action.item.stock, incoming)
        if (notice) {
          return reject(state, notice)
        }

        return accept([...state.items, withQuantity(action.item, incoming)])
      }

      const quantity = current.quantity + incoming
      if (quantity < 1) {
        return accept(state.items.filter((item) => item.productId !== action.item.productId))
      }

      const notice = limitNotice(action.item.name, action.item.stock, quantity)
      if (notice) {
        return reject(state, notice)
      }

      return accept(
        state.items.map((item) =>
          item.productId === action.item.productId ? withQuantity(item, quantity, action.item.stock) : item,
        ),
      )
    }
    case 'remove': {
      if (!state.items.some((item) => item.productId === action.productId)) {
        return state
      }

      return accept(state.items.filter((item) => item.productId !== action.productId))
    }
    case 'setQuantity': {
      const current = state.items.find((item) => item.productId === action.productId)
      if (!current) {
        return state
      }

      if (action.quantity < 1) {
        return accept(state.items.filter((item) => item.productId !== action.productId))
      }

      const notice = limitNotice(current.name, current.stock, action.quantity)
      if (notice) {
        return reject(state, notice)
      }

      return accept(
        state.items.map((item) =>
          item.productId === action.productId ? withQuantity(item, action.quantity) : item,
        ),
      )
    }
    case 'clear':
      return state.items.length === 0 ? state : accept([])
    case 'hydrate':
      return accept(action.items.map((item) => withQuantity(item, item.quantity)))
    default: {
      const unreachable: never = action
      return unreachable
    }
  }
}
