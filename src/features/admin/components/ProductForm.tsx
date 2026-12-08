import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { toProductErrorMessage } from '../productErrors'
import { createProduct, updateProduct } from '../services/productRepository'
import {
  hasProductFormErrors,
  toProductDraft,
  validateProductForm,
  type ProductDraft,
  type ProductFormErrors,
} from '../validateProductForm'

type ProductFormProps = {
  mode: 'create' | 'edit'
  productId?: string
  initial?: ProductDraft
}

export function ProductForm({ mode, productId, initial }: ProductFormProps) {
  const navigate = useNavigate()
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [price, setPrice] = useState(initial ? String(initial.price) : '')
  const [category, setCategory] = useState(initial?.category ?? '')
  const [stock, setStock] = useState(initial ? String(initial.stock) : '')
  const [errors, setErrors] = useState<ProductFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = { name, description, price, category, stock }
    const nextErrors = validateProductForm(input)
    setErrors(nextErrors)
    setFormError(null)

    if (hasProductFormErrors(nextErrors)) {
      return
    }

    const draft = toProductDraft(input)
    const updatedAt = new Date().toISOString()
    setSubmitting(true)

    try {
      if (mode === 'create') {
        await createProduct({
          ...draft,
          imageUrl: '',
          createdAt: updatedAt,
          updatedAt,
        })
        navigate('/panel/productos', { state: { notice: 'Producto creado.' } })
        return
      }

      if (!productId) {
        setFormError('No pudimos guardar el producto.')
        return
      }

      await updateProduct(productId, { ...draft, updatedAt })
      navigate('/panel/productos', { state: { notice: 'Producto actualizado.' } })
    } catch (error) {
      setFormError(toProductErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={(event) => void handleSubmit(event)}>
      <Field
        describedBy={errors.name ? 'product-name-error' : undefined}
        error={errors.name}
        id="product-name"
        label="Nombre"
        onChange={setName}
        value={name}
      />
      <label className="flex flex-col gap-1 text-sm font-medium text-stone-700" htmlFor="product-description">
        Descripción
        <textarea
          className="min-h-28 rounded-lg border border-stone-300 bg-white px-3 py-2 text-base text-stone-900"
          id="product-description"
          onChange={(event) => setDescription(event.target.value)}
          value={description}
        />
      </label>
      <Field
        describedBy={errors.price ? 'product-price-error' : undefined}
        error={errors.price}
        id="product-price"
        inputMode="decimal"
        label="Precio"
        onChange={setPrice}
        value={price}
      />
      <Field id="product-category" label="Categoría" onChange={setCategory} value={category} />
      <Field
        describedBy={errors.stock ? 'product-stock-error' : undefined}
        error={errors.stock}
        id="product-stock"
        inputMode="numeric"
        label="Stock"
        onChange={setStock}
        value={stock}
      />
      <p className="text-sm leading-relaxed text-stone-600">
        La foto queda vacía en un alta y no se cambia en una edición. La carga del archivo llega después.
      </p>
      {formError ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm leading-relaxed text-red-800" role="alert">
          {formError}
        </p>
      ) : null}
      <button
        className="h-11 rounded-lg bg-teal-800 text-base font-medium text-white disabled:opacity-60"
        disabled={submitting}
        type="submit"
      >
        {submitting ? 'Guardando…' : 'Guardar producto'}
      </button>
    </form>
  )
}

type FieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  describedBy?: string
  inputMode?: 'decimal' | 'numeric' | 'text'
}

function Field({ id, label, value, onChange, error, describedBy, inputMode = 'text' }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="flex flex-col gap-1 text-sm font-medium text-stone-700" htmlFor={id}>
        {label}
        <input
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-base text-stone-900"
          id={id}
          inputMode={inputMode}
          onChange={(event) => onChange(event.target.value)}
          value={value}
        />
      </label>
      {error ? (
        <span className="text-sm font-normal text-red-700" id={`${id}-error`}>
          {error}
        </span>
      ) : null}
    </div>
  )
}
