import { RouteNotice } from '../features/auth/components/RouteNotice'
import { CatalogView } from '../features/catalog/components/CatalogView'
import { useProducts } from '../features/catalog/hooks/useProducts'

export function HomePage() {
  const { products, loading, error } = useProducts()

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8">
      <RouteNotice />
      <div>
        <p className="text-sm font-medium uppercase tracking-wider text-teal-800">Retail</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Tienda Patagonix</h1>
      </div>
      <CatalogView error={error} loading={loading} products={products} />
    </main>
  )
}
