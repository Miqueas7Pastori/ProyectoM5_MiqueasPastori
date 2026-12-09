import { useEffect, useState } from 'react'
import type { QueryDocumentSnapshot } from 'firebase/firestore'
import type { Product } from '../../../types'
import {
  ALL_CATEGORIES,
  subscribeToCategories,
  subscribeToProducts,
  type ProductPageInfo,
} from '../services/productService'

const emptyPage: ProductPageInfo = { hasNext: false, nextCursor: null }

export function useProducts() {
  const [category, setCategoryState] = useState(ALL_CATEGORIES)
  const [categories, setCategories] = useState<string[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [cursors, setCursors] = useState<Array<QueryDocumentSnapshot | null>>([null])
  const [pageInfo, setPageInfo] = useState<ProductPageInfo>(emptyPage)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const cursor = cursors.at(-1) ?? null

  function setCategory(next: string) {
    setCategoryState(next)
    setCursors([null])
    setPageInfo(emptyPage)
  }

  function goNext() {
    if (!pageInfo.hasNext || !pageInfo.nextCursor) {
      return
    }

    setCursors((current) => [...current, pageInfo.nextCursor])
  }

  function goPrevious() {
    setCursors((current) => (current.length > 1 ? current.slice(0, -1) : current))
  }

  useEffect(() => {
    setLoading(true)

    const unsubscribe = subscribeToProducts(
      category,
      (nextProducts, page) => {
        setProducts(nextProducts)
        setPageInfo(page ?? emptyPage)
        setError(null)
        setLoading(false)
      },
      (message) => {
        setError(message)
        setLoading(false)
      },
      cursor,
    )

    return unsubscribe
  }, [category, cursor])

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

  return {
    products,
    loading,
    error,
    category,
    categories,
    setCategory,
    page: cursors.length,
    hasNext: pageInfo.hasNext,
    hasPrevious: cursors.length > 1,
    goNext,
    goPrevious,
  }
}
