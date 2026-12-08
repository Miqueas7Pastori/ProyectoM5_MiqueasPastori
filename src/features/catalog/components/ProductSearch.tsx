type ProductSearchProps = {
  value: string
  onChange: (value: string) => void
}

export function ProductSearch({ value, onChange }: ProductSearchProps) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
      Buscar por nombre
      <input
        autoComplete="off"
        className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-base text-stone-900"
        onChange={(event) => onChange(event.target.value)}
        placeholder="Mate, bombilla…"
        type="search"
        value={value}
      />
    </label>
  )
}
