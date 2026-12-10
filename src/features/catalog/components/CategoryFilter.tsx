import { ALL_CATEGORIES } from '../services/productService'

type CategoryFilterProps = {
  category: string
  categories: string[]
  onChange: (category: string) => void
  favoritesSelected: boolean
  onFavorites: () => void
}

export function CategoryFilter({
  category,
  categories,
  onChange,
  favoritesSelected,
  onFavorites,
}: CategoryFilterProps) {
  const options = [ALL_CATEGORIES, ...categories.filter((item) => item !== ALL_CATEGORIES)]

  return (
    <div
      className="flex w-full min-w-0 gap-2 overflow-x-auto pb-1"
      role="group"
      aria-label="Filtrar por categoría"
    >
      {options.map((option) => {
        const selected = !favoritesSelected && option === category
        const label = option === ALL_CATEGORIES ? 'Todas' : option
        const favorites = option === ALL_CATEGORIES

        return (
          <span className="contents" key={option}>
            <button
              aria-pressed={selected}
              className={
                selected
                  ? 'h-11 shrink-0 rounded-full bg-cta px-4 text-sm font-medium text-cta-ink'
                  : 'h-11 shrink-0 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink'
              }
              onClick={() => onChange(option)}
              type="button"
            >
              {label}
            </button>
            {favorites ? (
              <button
                aria-pressed={favoritesSelected}
                className={
                  favoritesSelected
                    ? 'h-11 shrink-0 rounded-full bg-accent px-4 text-sm font-medium text-accent-ink ring-2 ring-ink ring-offset-2 ring-offset-canvas'
                    : 'h-11 shrink-0 rounded-full bg-accent px-4 text-sm font-medium text-accent-ink'
                }
                onClick={onFavorites}
                type="button"
              >
                Favoritos
              </button>
            ) : null}
          </span>
        )
      })}
    </div>
  )
}
