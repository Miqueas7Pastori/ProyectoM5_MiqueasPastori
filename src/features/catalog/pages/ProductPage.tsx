import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card } from '../../../components/Card'
import { EmptyState } from '../../../components/EmptyState'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { LoadingState } from '../../../components/LoadingState'
import { AddToCartButton } from '../../cart/components/AddToCartButton'
import { CartNotice } from '../../cart/components/CartNotice'
import { formatPrice } from '../components/formatPrice'
import { ProductImage } from '../components/ProductImage'
import { useProduct } from '../hooks/useProduct'
import { FavoriteButton } from '../../library/components/FavoriteButton'
import { useLibrary } from '../../library/context/LibraryContext'

function stockLabel(stock: number): string {
  if (stock <= 0) {
    return 'Sin stock'
  }

  if (stock === 1) {
    return 'Queda 1 unidad'
  }

  return `Quedan ${stock} unidades`
}

export function ProductPage() {
  const { productId = '' } = useParams()
  const { product, loading, error } = useProduct(productId)
  const { remember } = useLibrary()
  const seenId = useRef('')

  useEffect(() => {
    if (!product || seenId.current === product.id) {
      return
    }

    seenId.current = product.id
    remember(product)
  }, [product, remember])

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
      <Link className="inline-flex h-11 items-center text-base font-medium text-teal-800" to="/">
        Volver al catálogo
      </Link>
      {loading ? <LoadingState>Cargando producto…</LoadingState> : null}
      {error ? <ErrorMessage>{error}</ErrorMessage> : null}
      {!loading && !error && !product ? <EmptyState>No encontramos ese producto.</EmptyState> : null}
      {!loading && !error && product ? (
        <Card as="article" className="grid grid-cols-1 gap-4 overflow-hidden">
          <ProductImage imageUrl={product.imageUrl} name={product.name} />
          <div className="flex flex-col gap-2 px-4 pb-5">
            <p className="text-xs font-medium uppercase tracking-wide text-teal-800">{product.category}</p>
            <h1 className="text-3xl font-semibold tracking-tight break-words">{product.name}</h1>
            <p className="text-base text-stone-700">{formatPrice(product.price)}</p>
            <p className="text-base leading-relaxed text-stone-800">
              {product.description.trim() ? product.description : 'Sin descripción'}
            </p>
            <p className="text-base text-stone-700">{stockLabel(product.stock)}</p>
            <CartNotice />
            <FavoriteButton product={product} />
            <AddToCartButton product={product} />
          </div>
        </Card>
      ) : null}
    </main>
  )
}
