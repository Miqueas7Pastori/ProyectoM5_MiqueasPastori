import { useState } from 'react'
import { RouteNotice } from '../features/auth/components/RouteNotice'
import { CartNotice } from '../features/cart/components/CartNotice'
import { CatalogView } from '../features/catalog/components/CatalogView'
import { CategoryFilter } from '../features/catalog/components/CategoryFilter'
import { ProductSearch } from '../features/catalog/components/ProductSearch'
import { SEARCH_DEBOUNCE_MS, useDebounce } from '../features/catalog/hooks/useDebounce'
import { useProducts } from '../features/catalog/hooks/useProducts'
import { productsMatchingName } from '../features/catalog/services/productSearch'
import { useLibrary } from '../features/library/context/LibraryContext'
import { savedToProduct } from '../features/library/savedProducts'
import { ALL_CATEGORIES } from '../features/catalog/services/productService'

const FAVORITES_EMPTY = 'Todavía no has marcado ningún producto como favorito'

function catalogEmptyMessage(category: string, query: string, favorites: boolean): string {
  if (query.trim()) {
    return 'Ningún producto coincide con esa búsqueda.'
  }

  if (favorites) {
    return FAVORITES_EMPTY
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
  const { favorites } = useLibrary()
  const [query, setQuery] = useState('')
  const [showFavorites, setShowFavorites] = useState(false)
  const debouncedQuery = useDebounce(query, SEARCH_DEBOUNCE_MS)
  const catalogProducts = showFavorites ? favorites.map(savedToProduct) : products
  const visibleProducts = productsMatchingName(catalogProducts, debouncedQuery)

  return (
    <main className="flex w-full flex-col gap-6 py-8">
      <RouteNotice />
      <section className="overflow-hidden rounded-2xl bg-surface px-6 py-10 sm:px-10 sm:py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Tech©</p>
        <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight sm:text-6xl">Patagonix Gaming</h1>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
          Gabinetes, monitores, teclados y periféricos. Todo lo que necesites para armar el setup.
        </p>
      </section>
      <CategoryFilter
        categories={categories}
        category={category}
        favoritesSelected={showFavorites}
        onChange={(next) => {
          setShowFavorites(false)
          setCategory(next)
        }}
        onFavorites={() => setShowFavorites(true)}
      />
      <ProductSearch onChange={setQuery} value={query} />
      <CartNotice />
      <CatalogView
        emptyMessage={catalogEmptyMessage(category, debouncedQuery, showFavorites)}
        error={showFavorites ? null : error}
        loading={showFavorites ? false : loading}
        products={visibleProducts}
      />
      {!showFavorites && (hasPrevious || hasNext) ? (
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
    </main>
  )
}
