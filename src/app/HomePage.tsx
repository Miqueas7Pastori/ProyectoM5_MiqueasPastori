import { useState } from 'react'
import { RouteNotice } from '../features/auth/components/RouteNotice'
import { CartNotice } from '../features/cart/components/CartNotice'
import { CatalogView } from '../features/catalog/components/CatalogView'
import { CategoryFilter } from '../features/catalog/components/CategoryFilter'
import { ProductSearch } from '../features/catalog/components/ProductSearch'
import { SEARCH_DEBOUNCE_MS, useDebounce } from '../features/catalog/hooks/useDebounce'
import { useProducts } from '../features/catalog/hooks/useProducts'
import { productsMatchingName } from '../features/catalog/services/productSearch'
import { LibraryPreview } from '../features/library/components/LibraryPreview'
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
  const {
    products,
    loading,
    error,
    category,
    categories,
    setCategory,
    page = 1,
    hasNext = false,
    hasPrevious = false,
    goNext,
    goPrevious,
  } = useProducts()
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, SEARCH_DEBOUNCE_MS)
  const visibleProducts = productsMatchingName(products, debouncedQuery)

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8">
      <RouteNotice />
      <section className="overflow-hidden rounded-2xl bg-surface px-6 py-10 sm:px-10 sm:py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Tienda</p>
        <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight sm:text-6xl">Tienda Patagonix</h1>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
          Mirá el catálogo, armá el carrito y confirmá la compra. El pago de esta demo es simulado.
        </p>
      </section>
      <CategoryFilter categories={categories} category={category} onChange={setCategory} />
      <ProductSearch onChange={setQuery} value={query} />
      <CartNotice />
      <CatalogView
        emptyMessage={catalogEmptyMessage(category, debouncedQuery)}
        error={error}
        loading={loading}
        products={visibleProducts}
      />
      {hasPrevious || hasNext ? (
        <nav aria-label="Páginas del catálogo" className="flex items-center justify-between gap-3">
          <button
            className="h-11 rounded-lg border border-line bg-surface px-4 text-base font-medium text-ink disabled:opacity-60"
            disabled={!hasPrevious}
            onClick={goPrevious}
            type="button"
          >
            Anterior
          </button>
          <p className="text-sm text-muted">Página {page}</p>
          <button
            className="h-11 rounded-lg border border-line bg-surface px-4 text-base font-medium text-ink disabled:opacity-60"
            disabled={!hasNext}
            onClick={goNext}
            type="button"
          >
            Siguiente
          </button>
        </nav>
      ) : null}
      <LibraryPreview />
    </main>
  )
}
