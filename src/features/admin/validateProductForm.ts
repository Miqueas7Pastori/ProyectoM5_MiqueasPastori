export type ProductFormInput = {
  name: string
  description: string
  price: string
  category: string
  stock: string
}

export type ProductFormErrors = {
  name?: string
  price?: string
  stock?: string
}

export type ProductDraft = {
  name: string
  description: string
  price: number
  category: string
  stock: number
}

function parsePrice(value: string): number | null {
  const trimmed = value.trim().replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return null
  }

  const price = Number(trimmed)
  return Number.isFinite(price) ? price : null
}

function parseStock(value: string): number | null {
  const trimmed = value.trim()
  if (!/^\d+$/.test(trimmed)) {
    return null
  }

  return Number(trimmed)
}

export function validateProductForm(input: ProductFormInput): ProductFormErrors {
  const errors: ProductFormErrors = {}
  const price = parsePrice(input.price)
  const stock = parseStock(input.stock)

  if (!input.name.trim()) {
    errors.name = 'Ingresá el nombre.'
  }

  if (price === null || price <= 0) {
    errors.price = 'El precio tiene que ser mayor a cero.'
  }

  if (stock === null) {
    errors.stock = 'El stock tiene que ser un entero mayor o igual a cero.'
  }

  return errors
}

export function hasProductFormErrors(errors: ProductFormErrors): boolean {
  return Boolean(errors.name || errors.price || errors.stock)
}

export function toProductDraft(input: ProductFormInput): ProductDraft {
  return {
    name: input.name.trim(),
    description: input.description.trim(),
    price: parsePrice(input.price) ?? 0,
    category: input.category.trim(),
    stock: parseStock(input.stock) ?? 0,
  }
}
