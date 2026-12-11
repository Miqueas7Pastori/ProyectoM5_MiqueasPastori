import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Product } from '../../../types'
import { AddToCartButton } from '../../cart/components/AddToCartButton'
import { CartNotice } from '../../cart/components/CartNotice'
import { FavoriteButton } from '../../library/components/FavoriteButton'
import { useLibrary } from '../../library/context/LibraryContext'
import { useProduct } from '../hooks/useProduct'
import { formatPrice } from './formatPrice'
import { ProductImage } from './ProductImage'

function stockLabel(stock: number): string {
  if (stock <= 0) {
    return 'Sin stock'
  }

  if (stock === 1) {
    return 'Queda 1 unidad'
  }

  return `Quedan ${stock} unidades`
}

export function ProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const seenId = useRef('')
  const onCloseRef = useRef(onClose)
  const { remember } = useLibrary()
  onCloseRef.current = onClose
  const live = useProduct(product.id)
  const missing = !live.loading && !live.error && live.product === null
  const shown = live.product ?? product

  useEffect(() => {
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    if (!live.product || seenId.current === live.product.id) {
      return
    }

    seenId.current = live.product.id
    remember(live.product)
  }, [live.product, remember])

  const description = shown.description.trim()
    ? shown.description
    : live.loading
      ? 'Cargando producto…'
      : 'Sin descripción'

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div
        aria-labelledby={titleId}
        aria-modal="true"
        className="relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface shadow-xl"
        role="dialog"
      >
        <button
          aria-label="Cerrar"
          className="absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-canvas/80 text-xl leading-none text-ink"
          onClick={onClose}
          ref={closeRef}
          type="button"
        >
          ×
        </button>
        <ProductImage fit="contain" imageUrl={shown.imageUrl} name={shown.name} />
        <div className="flex flex-col gap-2 px-5 py-5">
          <p className="text-xs font-medium uppercase tracking-wide text-accent">{shown.category}</p>
          <h2 className="pr-10 text-3xl font-semibold tracking-tight break-words" id={titleId}>
            {shown.name}
          </h2>
          <p className="text-base text-muted">{formatPrice(shown.price)}</p>
          <p className="text-base leading-relaxed text-ink">{description}</p>
          <p className="text-base text-muted">{stockLabel(shown.stock)}</p>
          {missing ? (
            <p role="status">Este producto ya no está en la tienda.</p>
          ) : (
            <>
              <CartNotice />
              <FavoriteButton product={shown} />
              <AddToCartButton product={shown} />
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
