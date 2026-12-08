import { Link, useParams } from 'react-router-dom'
import { AddToCartButton } from '../../cart/components/AddToCartButton'
import { CartNotice } from '../../cart/components/CartNotice'
import { formatPrice } from '../components/formatPrice'
import { ProductImage } from '../components/ProductImage'
import { useProduct } from '../hooks/useProduct'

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

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
      <Link className="inline-flex h-11 items-center text-base font-medium text-teal-800" to="/">
        Volver al catálogo
      </Link>
      {loading ? (
        <div aria-busy="true" className="grid grid-cols-1 gap-4">
          <p className="sr-only">Cargando producto…</p>
          <div className="aspect-square animate-pulse rounded-2xl bg-stone-200" />
          <div className="h-8 animate-pulse rounded-lg bg-stone-200" />
        </div>
      ) : null}
      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm leading-relaxed text-red-800" role="alert">
          {error}
        </p>
      ) : null}
      {!loading && !error && !product ? (
        <p className="rounded-lg bg-white px-4 py-8 text-base text-stone-600" role="status">
          No encontramos ese producto.
        </p>
      ) : null}
      {!loading && !error && product ? (
        <article className="grid grid-cols-1 gap-4 overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <ProductImage imageUrl={product.imageUrl} name={product.name} />
          <div className="flex flex-col gap-2 px-4 pb-5">
            <p className="text-xs font-medium uppercase tracking-wide text-teal-800">{product.category}</p>
            <h1 className="text-3xl font-semibold tracking-tight">{product.name}</h1>
            <p className="text-base text-stone-700">{formatPrice(product.price)}</p>
            <p className="text-base leading-relaxed text-stone-800">
              {product.description.trim() ? product.description : 'Sin descripción'}
            </p>
            <p className="text-base text-stone-700">{stockLabel(product.stock)}</p>
            <CartNotice />
            <AddToCartButton product={product} />
          </div>
        </article>
      ) : null}
    </main>
  )
}
