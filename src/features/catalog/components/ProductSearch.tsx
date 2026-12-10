import { TextField } from '../../../components/TextField'

type ProductSearchProps = {
  value: string
  onChange: (value: string) => void
}

export function ProductSearch({ value, onChange }: ProductSearchProps) {
  return (
    <TextField
      autoComplete="off"
      id="catalog-search"
      label="Buscar por nombre"
      onChange={onChange}
      placeholder="Gabinete, monitores, teclados…"
      type="search"
      value={value}
    />
  )
}
