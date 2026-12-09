import type { Product } from '../../../types'
import { useLibrary } from '../context/LibraryContext'

export function FavoriteButton({ product }: { product: Product }) {
  const { isFavorite, toggleFavorite } = useLibrary()
  const saved = isFavorite(product.id)

  return (
    <button
      aria-pressed={saved}
      className="h-11 w-full rounded-lg border border-line bg-surface px-4 text-base font-medium text-ink"
      onClick={() => toggleFavorite(product)}
      type="button"
    >
      {saved ? 'Quitar de favoritos' : 'Agregar a favoritos'}
    </button>
  )
}
