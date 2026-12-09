import { Link } from 'react-router-dom'
import { Card } from '../../../components/Card'
import { EmptyState } from '../../../components/EmptyState'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { LoadingState } from '../../../components/LoadingState'
import { AddToCartButton } from '../../cart/components/AddToCartButton'
import type { Product } from '../../../types'
import { formatPrice } from './formatPrice'
import { ProductImage } from './ProductImage'

type CatalogViewProps = {
  products: Product[]
  loading: boolean
  error: string | null
  emptyMessage?: string
}

export function CatalogView({
  products,
  loading,
  error,
  emptyMessage = 'Todavía no hay productos en la tienda.',
}: CatalogViewProps) {
  if (loading) {
    return <LoadingState>Cargando productos…</LoadingState>
  }

  if (error) {
    return <ErrorMessage>{error}</ErrorMessage>
  }

  if (products.length === 0) {
    return <EmptyState>{emptyMessage}</EmptyState>
  }

  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <Card as="li" className="flex flex-col" key={product.id}>
          <Link className="group block" to={`/producto/${product.id}`}>
            <ProductImage imageUrl={product.imageUrl} name={product.name} />
            <div className="flex flex-col gap-1 px-4 py-4">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">{product.category}</p>
              <h2 className="text-lg font-semibold break-words">{product.name}</h2>
              <p className="text-base font-medium text-ink">{formatPrice(product.price)}</p>
            </div>
          </Link>
          <div className="px-4 pb-4">
            <AddToCartButton product={product} />
          </div>
        </Card>
      ))}
    </ul>
  )
}
