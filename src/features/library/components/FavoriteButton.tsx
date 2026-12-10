import type { Product } from '../../../types'
import { useLibrary } from '../context/LibraryContext'

function Star({ saved }: { saved: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`h-5 w-5 ${saved ? 'fill-amber-400 text-amber-400' : 'fill-none text-zinc-400'}`}
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M12 3.2 14.7 8.7l6 .9-4.4 4.2 1 6-5.3-2.8L6.7 19.8l1-6L3.3 9.6l6-.9L12 3.2Z" />
    </svg>
  )
}

export function FavoriteButton({ product, icon = false }: { product: Product; icon?: boolean }) {
  const { isFavorite, toggleFavorite } = useLibrary()
  const saved = isFavorite(product.id)

  if (icon) {
    return (
      <button
        aria-label={saved ? 'Quitar de favoritos' : 'Agregar a favoritos'}
        aria-pressed={saved}
        className="absolute top-2 right-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-canvas/80"
        onClick={() => toggleFavorite(product)}
        type="button"
      >
        <Star saved={saved} />
      </button>
    )
  }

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
