import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { Card } from '../../../components/Card'
import { EmptyState } from '../../../components/EmptyState'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { LoadingState } from '../../../components/LoadingState'
import { formatPrice } from '../../catalog/components/formatPrice'
import type { Product } from '../../../types'
import { useAdminProducts } from '../hooks/useAdminProducts'
import { toProductDeleteErrorMessage } from '../productErrors'
import { deleteProduct } from '../services/productRepository'

function ProductThumb({ name, imageUrl }: { name: string; imageUrl: string }) {
  const [failed, setFailed] = useState(false)
  const source = imageUrl.trim()

  if (!source || failed) {
    return (
      <span className="flex h-24 w-32 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-xs text-muted">
        Sin foto
      </span>
    )
  }

  return (
    <img
      alt={name}
      className="h-24 w-32 shrink-0 rounded-xl object-cover"
      onError={() => setFailed(true)}
      src={source}
    />
  )
}

function readNotice(state: unknown): string | null {
  if (!state || typeof state !== 'object' || !('notice' in state)) {
    return null
  }

  const notice = state.notice
  return typeof notice === 'string' ? notice : null
}

type ProductRowProps = {
  product: Product
  confirming: boolean
  deleting: boolean
  onAsk: () => void
  onCancel: () => void
  onConfirm: () => void
}

function ProductRow({ product, confirming, deleting, onAsk, onCancel, onConfirm }: ProductRowProps) {
  const description = product.description.trim() ? product.description : 'Sin descripción'

  return (
    <Card as="li" className="flex items-start gap-3 p-3">
      <ProductThumb imageUrl={product.imageUrl} name={product.name} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold leading-tight break-words">{product.name}</h2>
          <p className="shrink-0 text-lg font-semibold">{formatPrice(product.price)}</p>
        </div>
        <p className="text-sm text-muted">
          {product.category} · Stock {product.stock}
        </p>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted">{description}</p>
      {confirming ? (
        <div className="flex flex-col gap-2">
          <p className="text-base leading-relaxed text-ink">
            ¿Eliminar {product.name}? Las compras ya hechas siguen con el nombre y el precio de ese momento.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              className="h-11 w-full rounded-lg bg-red-800 px-4 text-base font-medium text-white disabled:opacity-60 sm:w-auto"
              disabled={deleting}
              onClick={onConfirm}
              type="button"
            >
              {deleting ? 'Eliminando…' : 'Sí, eliminar'}
            </button>
            <Button className="w-full px-4 sm:w-auto" disabled={deleting} onClick={onCancel} type="button" variant="secondary">
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-line px-4 text-base font-medium text-ink sm:w-auto"
            to={`/panel/productos/${product.id}/editar`}
          >
            Editar
          </Link>
          <Button className="w-full px-4 sm:w-auto" onClick={onAsk} type="button" variant="secondary">
            Eliminar
          </Button>
        </div>
      )}
      </div>
    </Card>
  )
}

export function AdminProductsPage() {
  const location = useLocation()
  const notice = readNotice(location.state)
  const { products, loading, error } = useAdminProducts()
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  async function confirmDelete(productId: string) {
    setDeleting(true)
    setDeleteError(null)

    try {
      await deleteProduct(productId)
      setPendingId(null)
    } catch (caught) {
      setDeleteError(toProductDeleteErrorMessage(caught))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">Productos</h1>
        <Link
          className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-cta px-4 text-base font-medium text-cta-ink sm:w-auto"
          to="/panel/productos/nuevo"
        >
          Nuevo producto
        </Link>
      </div>
      {notice ? (
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm leading-relaxed text-ink" role="status">
          {notice}
        </p>
      ) : null}
      {loading ? <LoadingState>Cargando productos…</LoadingState> : null}
      {error ? <ErrorMessage>{error}</ErrorMessage> : null}
      {deleteError ? <ErrorMessage>{deleteError}</ErrorMessage> : null}
      {!loading && !error && products.length === 0 ? (
        <EmptyState>Todavía no hay productos para administrar.</EmptyState>
      ) : null}
      {!loading && !error && products.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {products.map((product) => (
            <ProductRow
              confirming={pendingId === product.id}
              deleting={deleting && pendingId === product.id}
              key={product.id}
              onAsk={() => {
                setPendingId(product.id)
                setDeleteError(null)
              }}
              onCancel={() => setPendingId(null)}
              onConfirm={() => void confirmDelete(product.id)}
              product={product}
            />
          ))}
        </ul>
      ) : null}
    </main>
  )
}
