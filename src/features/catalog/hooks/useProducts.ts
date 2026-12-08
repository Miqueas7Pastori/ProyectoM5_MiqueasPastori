import { useEffect, useState } from 'react'
import type { Product } from '../../../types'
import { ALL_CATEGORIES, subscribeToCategories, subscribeToProducts } from '../services/productService'

export function useProducts() {
  const [category, setCategory] = useState(ALL_CATEGORIES)
  const [categories, setCategories] = useState<string[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)

    const unsubscribe = subscribeToProducts(
      category,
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

    return unsubscribe
  }, [category])

  useEffect(() => {
    const unsubscribe = subscribeToCategories(
      (nextCategories) => {
        setCategories(nextCategories)
      },
      () => {
        setCategories([])
      },
    )

    return unsubscribe
  }, [])

  return { products, loading, error, category, categories, setCategory }
}
