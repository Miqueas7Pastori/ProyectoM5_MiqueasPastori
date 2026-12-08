import { Link, useParams } from 'react-router-dom'
import { useProduct } from '../../catalog/hooks/useProduct'
import { ProductForm } from '../components/ProductForm'

export function ProductEditPage() {
  const { productId = '' } = useParams()
  const { product, loading, error } = useProduct(productId)

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
      <Link className="inline-flex h-11 items-center text-base font-medium text-teal-800" to="/panel/productos">
        Volver al listado
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">Editar producto</h1>
      {loading ? <p className="text-base text-stone-600">Cargando el producto…</p> : null}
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
        <ProductForm
          imageUrl={product.imageUrl}
          initial={{
            name: product.name,
            description: product.description,
            price: product.price,
            category: product.category,
            stock: product.stock,
          }}
          key={product.id}
          mode="edit"
          productId={product.id}
        />
      ) : null}
    </main>
  )
}
