import { ALL_CATEGORIES } from '../services/productService'

type CategoryFilterProps = {
  category: string
  categories: string[]
  onChange: (category: string) => void
}

export function CategoryFilter({ category, categories, onChange }: CategoryFilterProps) {
  const options = [ALL_CATEGORIES, ...categories.filter((item) => item !== ALL_CATEGORIES)]

  return (
    <div
      className="flex w-full min-w-0 gap-2 overflow-x-auto pb-1"
      role="group"
      aria-label="Filtrar por categoría"
    >
      {options.map((option) => {
        const selected = option === category
        const label = option === ALL_CATEGORIES ? 'Todas' : option

        return (
          <button
            aria-pressed={selected}
            className={
              selected
                ? 'h-11 shrink-0 rounded-full bg-teal-800 px-4 text-sm font-medium text-white'
                : 'h-11 shrink-0 rounded-full border border-stone-300 bg-white px-4 text-sm font-medium text-stone-800'
            }
            key={option}
            onClick={() => onChange(option)}
            type="button"
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
