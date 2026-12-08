import type { Product } from '../../../types'

export function productsMatchingName(products: Product[], query: string): Product[] {
  const needle = query.trim().toLocaleLowerCase('es')
  if (!needle) {
    return products
  }

  return products.filter((product) => product.name.toLocaleLowerCase('es').includes(needle))
}
