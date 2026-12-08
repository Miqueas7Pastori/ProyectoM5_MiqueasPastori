import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ProductImage } from '../../catalog/components/ProductImage'
import { imageContentTypeError } from '../imageContentTypes'
import { toProductErrorMessage } from '../productErrors'
import { createProduct, updateProduct } from '../services/productRepository'
import { ImageUploadError, uploadProductImage } from '../services/uploadProductImage'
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
  imageUrl?: string
}

export function ProductForm({ mode, productId, initial, imageUrl = '' }: ProductFormProps) {
  const navigate = useNavigate()
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [price, setPrice] = useState(initial ? String(initial.price) : '')
  const [category, setCategory] = useState(initial?.category ?? '')
  const [stock, setStock] = useState(initial ? String(initial.stock) : '')
  const [file, setFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<ProductFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = { name, description, price, category, stock }
    const nextErrors = validateProductForm(input)
    const fileError = file ? imageContentTypeError(file.type) : null
    setErrors(nextErrors)
    setFormError(fileError)

    if (hasProductFormErrors(nextErrors) || fileError) {
      return
    }

    const draft = toProductDraft(input)
    const updatedAt = new Date().toISOString()
    setSubmitting(true)

    try {
      const nextImageUrl = file ? await uploadProductImage(file) : null

      if (mode === 'create') {
        await createProduct({
          ...draft,
          imageUrl: nextImageUrl ?? '',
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

      await updateProduct(productId, {
        ...draft,
        updatedAt,
        ...(nextImageUrl ? { imageUrl: nextImageUrl } : {}),
      })
      navigate('/panel/productos', { state: { notice: 'Producto actualizado.' } })
    } catch (error) {
      setFormError(error instanceof ImageUploadError ? error.message : toProductErrorMessage(error))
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
      <label className="flex flex-col gap-1 text-sm font-medium text-stone-700" htmlFor="product-image">
        Foto
        <input
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="block w-full text-base text-stone-900 file:mr-3 file:h-11 file:rounded-lg file:border-0 file:bg-stone-200 file:px-4 file:text-base file:font-medium"
          id="product-image"
          onChange={(event) => {
            const next = event.target.files?.[0] ?? null
            setFile(next)
            setFormError(next ? imageContentTypeError(next.type) : null)
          }}
          type="file"
        />
      </label>
      {file ? <p className="text-sm text-stone-600">Foto nueva: {file.name}</p> : null}
      {!file && imageUrl ? <ProductImage imageUrl={imageUrl} name={name || 'Producto'} /> : null}
      {!file && !imageUrl ? (
        <p className="text-sm leading-relaxed text-stone-600">Sin foto, el producto se guarda igual.</p>
      ) : null}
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
