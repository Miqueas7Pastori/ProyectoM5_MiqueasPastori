import type { Product, CartItem } from '../../types'

export function toCartItem(product: Product): CartItem {
  return {
    productId: product.id,
    name: product.name,
    price: product.price,
    quantity: 1,
    stock: product.stock,
    imageUrl: product.imageUrl,
  }
}
