import type { CartItem } from '../../types'
import { sanitizeCartItems } from './mergeCartItems'

export const GUEST_CART_KEY = 'patagonix.cart'

export function readGuestCart(): CartItem[] {
  try {
    const raw = sessionStorage.getItem(GUEST_CART_KEY)
    if (!raw) {
      return []
    }

    return sanitizeCartItems(JSON.parse(raw))
  } catch {
    return []
  }
}

export function writeGuestCart(items: CartItem[]): void {
  try {
    sessionStorage.setItem(GUEST_CART_KEY, JSON.stringify(items))
  } catch {
    // El carrito en memoria sigue siendo el que mira la pantalla.
  }
}

export function clearGuestCart(): void {
  try {
    sessionStorage.removeItem(GUEST_CART_KEY)
  } catch {
    // Si el navegador bloquea el storage, no hay copia de invitado que borrar.
  }
}
