import { Link } from 'react-router-dom'
import { Card } from '../../../components/Card'
import { EmptyState } from '../../../components/EmptyState'
import { AddToCartButton } from '../../cart/components/AddToCartButton'
import { formatPrice } from '../../catalog/components/formatPrice'
import { ProductImage } from '../../catalog/components/ProductImage'
import { savedToProduct, type SavedProduct } from '../savedProducts'
import { FavoriteButton } from './FavoriteButton'

type SavedProductListProps = {
  items: SavedProduct[]
  emptyMessage: string
}

export function SavedProductList({ items, emptyMessage }: SavedProductListProps) {
  if (items.length === 0) {
    return <EmptyState>{emptyMessage}</EmptyState>
  }

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {items.map((item) => {
        const product = savedToProduct(item)
        return (
          <Card as="li" className="flex flex-col overflow-hidden" key={item.productId}>
            <Link className="block" to={`/producto/${item.productId}`}>
              <ProductImage imageUrl={item.imageUrl} name={item.name} />
              <div className="flex flex-col gap-1 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-teal-800">{item.category}</p>
                <h2 className="text-lg font-semibold break-words">{item.name}</h2>
                <p className="text-base text-stone-700">{formatPrice(item.price)}</p>
              </div>
            </Link>
            <div className="flex flex-col gap-2 px-4 pb-4">
              <FavoriteButton product={product} />
              <AddToCartButton product={product} />
            </div>
          </Card>
        )
      })}
    </ul>
  )
}
