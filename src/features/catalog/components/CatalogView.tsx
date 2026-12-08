import { useState } from 'react'
import type { Product } from '../../../types'
import { formatPrice } from './formatPrice'

type CatalogViewProps = {
  products: Product[]
  loading: boolean
  error: string | null
  emptyMessage?: string
}

function ProductImage({ name, imageUrl }: { name: string; imageUrl: string }) {
  const [failed, setFailed] = useState(false)

  if (!imageUrl || failed) {
    return (
      <div className="flex aspect-square items-center justify-center bg-stone-200 text-sm text-stone-500">
        Sin foto
      </div>
    )
  }

  return (
    <img
      alt={name}
      className="aspect-square w-full object-cover"
      onError={() => setFailed(true)}
      src={imageUrl}
    />
  )
}

export function CatalogView({
  products,
  loading,
  error,
  emptyMessage = 'Todavía no hay productos en la tienda.',
}: CatalogViewProps) {
  if (loading) {
    return (
      <div aria-busy="true" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <p className="sr-only">Cargando productos…</p>
        {['uno', 'dos', 'tres', 'cuatro'].map((item) => (
          <div className="h-64 animate-pulse rounded-2xl bg-stone-200" key={item} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <p className="rounded-lg bg-red-50 px-3 py-2 text-sm leading-relaxed text-red-800" role="alert">
        {error}
      </p>
    )
  }

  if (products.length === 0) {
    return (
      <p className="rounded-lg bg-white px-4 py-8 text-base text-stone-600" role="status">
        {emptyMessage}
      </p>
    )
  }

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {products.map((product) => (
        <li className="overflow-hidden rounded-2xl border border-stone-200 bg-white" key={product.id}>
          <ProductImage imageUrl={product.imageUrl} name={product.name} />
          <div className="flex flex-col gap-1 px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-teal-800">{product.category}</p>
            <h2 className="text-lg font-semibold">{product.name}</h2>
            <p className="text-base text-stone-700">{formatPrice(product.price)}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
