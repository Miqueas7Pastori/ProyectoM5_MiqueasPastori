import { useState } from 'react'
import { Card } from '../../../components/Card'
import type { Product } from '../../../types'
import { ProductDialog } from '../../catalog/components/ProductDialog'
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
  const [selected, setSelected] = useState<Product | null>(null)

  if (items.length === 0) {
    return <EmptyState>{emptyMessage}</EmptyState>
  }

  return (
    <>
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {items.map((item) => {
        const product = savedToProduct(item)
        return (
          <Card as="li" className="flex flex-col overflow-hidden" key={item.productId}>
            <button
              className="block w-full text-left"
              onClick={() => setSelected(product)}
              type="button"
            >
              <ProductImage imageUrl={item.imageUrl} name={item.name} />
              <div className="flex flex-col gap-1 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-accent">{item.category}</p>
                <h2 className="text-lg font-semibold break-words">{item.name}</h2>
                <p className="text-base text-muted">{formatPrice(item.price)}</p>
              </div>
            </button>
            <div className="flex flex-col gap-2 px-4 pb-4">
              <FavoriteButton product={product} />
              <AddToCartButton product={product} />
            </div>
          </Card>
        )
      })}
    </ul>
    {selected ? <ProductDialog onClose={() => setSelected(null)} product={selected} /> : null}
    </>
  )
}
