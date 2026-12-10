import { useEffect } from 'react'
import { useProduct } from '../../catalog/hooks/useProduct'
import { useCart } from '../../cart/hooks/useCart'
import { useLibrary } from '../context/LibraryContext'

function WatchSavedProduct({ productId }: { productId: string }) {
  const { product, loading, error } = useProduct(productId)
  const { forget } = useLibrary()
  const { removeItem } = useCart()

  useEffect(() => {
    if (loading || error || product) {
      return
    }

    forget(productId)
    removeItem(productId)
  }, [error, forget, loading, product, productId, removeItem])

  return null
}

export function DropDeletedSavedProducts() {
  const { recent, favorites } = useLibrary()
  const ids = [...new Set([...recent, ...favorites].map((item) => item.productId))]

  return ids.map((productId) => <WatchSavedProduct key={productId} productId={productId} />)
}
