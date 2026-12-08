import { Link, useLocation } from 'react-router-dom'
import { formatPrice } from '../../catalog/components/formatPrice'
import type { Product } from '../../../types'
import { useAdminProducts } from '../hooks/useAdminProducts'

function imageLabel(imageUrl: string): string {
  return imageUrl.trim() ? 'Con imagen' : 'Sin imagen'
}

function readNotice(state: unknown): string | null {
  if (!state || typeof state !== 'object' || !('notice' in state)) {
    return null
  }

  const notice = state.notice
  return typeof notice === 'string' ? notice : null
}

function ProductRow({ product }: { product: Product }) {
  return (
    <li className="flex flex-col gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3">
      <h2 className="text-lg font-semibold">{product.name}</h2>
      <p className="text-base text-stone-800">{formatPrice(product.price)}</p>
      <p className="text-base text-stone-700">{product.category}</p>
      <p className="text-base text-stone-700">Stock {product.stock}</p>
      <p className="text-base text-stone-700">{imageLabel(product.imageUrl)}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Link
          className="inline-flex h-11 items-center justify-center rounded-lg border border-stone-300 px-4 text-base font-medium text-stone-800"
          to={`/panel/productos/${product.id}/editar`}
        >
          Editar
        </Link>
        <button
          className="h-11 rounded-lg border border-stone-300 px-4 text-base font-medium text-stone-500"
          disabled
          type="button"
        >
          Eliminar
        </button>
      </div>
    </li>
  )
}

export function AdminProductsPage() {
  const location = useLocation()
  const notice = readNotice(location.state)
  const { products, loading, error } = useAdminProducts()

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">Productos</h1>
        <Link
          className="inline-flex h-11 items-center justify-center rounded-lg bg-teal-800 px-4 text-base font-medium text-white"
          to="/panel/productos/nuevo"
        >
          Nuevo producto
        </Link>
      </div>
      {notice ? (
        <p className="rounded-lg bg-teal-50 px-3 py-2 text-sm leading-relaxed text-teal-950" role="status">
          {notice}
        </p>
      ) : null}
      {loading ? <p className="text-base text-stone-600">Cargando productos…</p> : null}
      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm leading-relaxed text-red-800" role="alert">
          {error}
        </p>
      ) : null}
      {!loading && !error && products.length === 0 ? (
        <p className="rounded-lg bg-white px-4 py-8 text-base text-stone-600" role="status">
          Todavía no hay productos para administrar.
        </p>
      ) : null}
      {!loading && !error && products.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {products.map((product) => (
            <ProductRow key={product.id} product={product} />
          ))}
        </ul>
      ) : null}
    </main>
  )
}
