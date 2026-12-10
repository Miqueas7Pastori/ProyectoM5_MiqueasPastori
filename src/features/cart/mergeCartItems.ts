import type { CartItem } from '../../types'

export function sanitizeCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) {
    return []
  }

  const items: CartItem[] = []

  for (const entry of value) {
    if (!entry || typeof entry !== 'object') {
      continue
    }

    const item = entry as Partial<CartItem>
    if (typeof item.productId !== 'string' || item.productId.trim() === '') {
      continue
    }
    if (typeof item.name !== 'string') {
      continue
    }
    if (typeof item.price !== 'number' || !Number.isFinite(item.price)) {
      continue
    }
    if (typeof item.quantity !== 'number' || !Number.isFinite(item.quantity)) {
      continue
    }
    if (typeof item.stock !== 'number' || !Number.isFinite(item.stock)) {
      continue
    }

    const stock = Math.floor(item.stock)
    const quantity = Math.min(Math.floor(item.quantity), stock)
    if (quantity < 1 || stock < 1) {
      continue
    }

    items.push({
      productId: item.productId,
      name: item.name,
      price: item.price,
      quantity,
      stock,
      ...(typeof item.imageUrl === 'string' && item.imageUrl.trim() ? { imageUrl: item.imageUrl } : {}),
    })
  }

  return items
}

export function mergeCartItems(guestItems: CartItem[], userItems: CartItem[]): CartItem[] {
  const guest = sanitizeCartItems(guestItems)
  const user = sanitizeCartItems(userItems)
  const merged = user.map((item) => {
    const fromGuest = guest.find((candidate) => candidate.productId === item.productId)
    if (!fromGuest) {
      return item
    }

    return {
      ...item,
      quantity: Math.min(item.quantity + fromGuest.quantity, item.stock),
    }
  })

  const extras = guest.filter((item) => !user.some((current) => current.productId === item.productId))

  return [...merged, ...extras]
}
