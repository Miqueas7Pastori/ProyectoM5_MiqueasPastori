import type { Product } from '../../types'

export type SavedProduct = {
  productId: string
  name: string
  price: number
  imageUrl: string
  category: string
  stock: number
}

export const RECENT_LIMIT = 8

export function toSavedProduct(product: Product): SavedProduct {
  return {
    productId: product.id,
    name: product.name,
    price: product.price,
    imageUrl: product.imageUrl,
    category: product.category,
    stock: product.stock,
  }
}

export function savedToProduct(item: SavedProduct): Product {
  return {
    id: item.productId,
    name: item.name,
    description: '',
    price: item.price,
    category: item.category,
    imageUrl: item.imageUrl,
    stock: item.stock,
    createdAt: '',
    updatedAt: '',
  }
}

function isSavedProduct(value: unknown): value is SavedProduct {
  if (!value || typeof value !== 'object') {
    return false
  }

  const item = value as Record<string, unknown>
  return typeof item.productId === 'string'
    && item.productId.trim() !== ''
    && typeof item.name === 'string'
    && typeof item.price === 'number'
    && typeof item.imageUrl === 'string'
    && typeof item.category === 'string'
    && typeof item.stock === 'number'
}

export function sanitizeSavedProducts(value: unknown): SavedProduct[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value.filter(isSavedProduct)
}

export function rememberProduct(items: SavedProduct[], product: SavedProduct, limit = RECENT_LIMIT): SavedProduct[] {
  return [product, ...items.filter((item) => item.productId !== product.productId)].slice(0, limit)
}

export function toggleSavedProduct(items: SavedProduct[], product: SavedProduct): SavedProduct[] {
  if (items.some((item) => item.productId === product.productId)) {
    return items.filter((item) => item.productId !== product.productId)
  }

  return [product, ...items]
}

export function mergeSavedProducts(guest: SavedProduct[], remote: SavedProduct[], limit?: number): SavedProduct[] {
  const seen = new Set<string>()
  const merged: SavedProduct[] = []

  for (const item of [...guest, ...remote]) {
    if (seen.has(item.productId)) {
      continue
    }

    seen.add(item.productId)
    merged.push(item)
    if (limit !== undefined && merged.length >= limit) {
      break
    }
  }

  return merged
}
