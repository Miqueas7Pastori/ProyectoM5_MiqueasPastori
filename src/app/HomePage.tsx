import { useState } from 'react'
import { RouteNotice } from '../features/auth/components/RouteNotice'
import { CartNotice } from '../features/cart/components/CartNotice'
import { CatalogView } from '../features/catalog/components/CatalogView'
import { CategoryFilter } from '../features/catalog/components/CategoryFilter'
import { ProductSearch } from '../features/catalog/components/ProductSearch'
import { SEARCH_DEBOUNCE_MS, useDebounce } from '../features/catalog/hooks/useDebounce'
import { useProducts } from '../features/catalog/hooks/useProducts'
import { productsMatchingName } from '../features/catalog/services/productSearch'
import { ALL_CATEGORIES } from '../features/catalog/services/productService'

function catalogEmptyMessage(category: string, query: string): string {
  if (query.trim()) {
    return 'Ningún producto coincide con esa búsqueda.'
  }

  if (category === ALL_CATEGORIES) {
    return 'Todavía no hay productos en la tienda.'
  }

  return 'No hay productos en esta categoría.'
}

export function HomePage() {
  const { products, loading, error, category, categories, setCategory } = useProducts()
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, SEARCH_DEBOUNCE_MS)
  const visibleProducts = productsMatchingName(products, debouncedQuery)

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8">
      <RouteNotice />
      <div>
        <p className="text-sm font-medium uppercase tracking-wider text-teal-800">Retail</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Tienda Patagonix</h1>
      </div>
      <CategoryFilter categories={categories} category={category} onChange={setCategory} />
      <ProductSearch onChange={setQuery} value={query} />
      <CartNotice />
      <CatalogView
        emptyMessage={catalogEmptyMessage(category, debouncedQuery)}
        error={error}
        loading={loading}
        products={visibleProducts}
      />
    </main>
  )
}
