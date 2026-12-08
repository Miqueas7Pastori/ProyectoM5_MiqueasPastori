import { Link } from 'react-router-dom'
import { ProductForm } from '../components/ProductForm'

export function ProductCreatePage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
      <Link className="inline-flex h-11 items-center text-base font-medium text-teal-800" to="/panel/productos">
        Volver al listado
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">Nuevo producto</h1>
      <ProductForm mode="create" />
    </main>
  )
}
