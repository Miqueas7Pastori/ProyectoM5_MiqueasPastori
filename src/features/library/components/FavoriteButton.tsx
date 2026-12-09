import type { Product } from '../../../types'
import { useLibrary } from '../context/LibraryContext'

export function FavoriteButton({ product }: { product: Product }) {
  const { isFavorite, toggleFavorite } = useLibrary()
  const saved = isFavorite(product.id)

  return (
    <button
      aria-pressed={saved}
      className="h-11 w-full rounded-lg border border-stone-300 bg-white px-4 text-base font-medium text-stone-800"
      onClick={() => toggleFavorite(product)}
      type="button"
    >
      {saved ? 'Quitar de favoritos' : 'Agregar a favoritos'}
    </button>
  )
}
