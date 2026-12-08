import { useEffect, useState } from 'react'
import type { Product } from '../../../types'
import { subscribeToProduct } from '../services/productService'

export function useProduct(productId: string) {
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setProduct(null)
    setError(null)

    const unsubscribe = subscribeToProduct(
      productId,
      (nextProduct) => {
        setProduct(nextProduct)
        setError(null)
        setLoading(false)
      },
      (message) => {
        setProduct(null)
        setError(message)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [productId])

  return { product, loading, error }
}
