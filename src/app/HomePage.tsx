import { RouteNotice } from '../features/auth/components/RouteNotice'
import { CatalogView } from '../features/catalog/components/CatalogView'
import { CategoryFilter } from '../features/catalog/components/CategoryFilter'
import { useProducts } from '../features/catalog/hooks/useProducts'
import { ALL_CATEGORIES } from '../features/catalog/services/productService'

export function HomePage() {
  const { products, loading, error, category, categories, setCategory } = useProducts()
  const emptyMessage =
    category === ALL_CATEGORIES
      ? 'Todavía no hay productos en la tienda.'
      : 'No hay productos en esta categoría.'

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8">
      <RouteNotice />
      <div>
        <p className="text-sm font-medium uppercase tracking-wider text-teal-800">Retail</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Tienda Patagonix</h1>
      </div>
      <CategoryFilter categories={categories} category={category} onChange={setCategory} />
      <CatalogView emptyMessage={emptyMessage} error={error} loading={loading} products={products} />
    </main>
  )
}
