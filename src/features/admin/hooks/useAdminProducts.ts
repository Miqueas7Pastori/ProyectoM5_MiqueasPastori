import { useEffect, useState } from 'react'
import type { Product } from '../../../types'
import { subscribeToAdminProducts } from '../../catalog/services/productService'

export function useAdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)

    return subscribeToAdminProducts(
      (nextProducts) => {
        setProducts(nextProducts)
        setError(null)
        setLoading(false)
      },
      (message) => {
        setError(message)
        setLoading(false)
      },
    )
  }, [])

  return { products, loading, error }
}
