import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '../../../components/EmptyState'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { LoadingState } from '../../../components/LoadingState'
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
      {loading ? <LoadingState>Cargando el producto…</LoadingState> : null}
      {error ? <ErrorMessage>{error}</ErrorMessage> : null}
      {!loading && !error && !product ? <EmptyState>No encontramos ese producto.</EmptyState> : null}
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
