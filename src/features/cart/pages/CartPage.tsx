import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../../components/Card'
import { EmptyState } from '../../../components/EmptyState'
import type { CartItem } from '../../../types'
import { formatPrice } from '../../catalog/components/formatPrice'
import { lineTotal } from '../cartReducer'
import { CartNotice } from '../components/CartNotice'
import { useCart } from '../hooks/useCart'

function CartThumb({ imageUrl }: { imageUrl: string }) {
  const [failed, setFailed] = useState(false)

  if (!imageUrl || failed) {
    return (
      <span className="flex h-14 w-16 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-[10px] text-muted">
        Sin foto
      </span>
    )
  }

  return (
    <img
      alt=""
      className="h-14 w-16 shrink-0 rounded-lg object-cover"
      onError={() => setFailed(true)}
      src={imageUrl}
    />
  )
}

function CartLine({
  item,
  onQuantity,
  onRemove,
}: {
  item: CartItem
  onQuantity: (quantity: number) => void
  onRemove: () => void
}) {
  const inputId = `cantidad-${item.productId}`

  return (
    <Card as="li" className="flex items-center gap-3 p-2">
      <CartThumb imageUrl={item.imageUrl ?? ''} />
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-base font-semibold leading-tight">{item.name}</h2>
        <p className="mt-0.5 text-sm text-muted">
          {formatPrice(lineTotal(item))}
          {item.quantity > 1 ? ` · ${item.quantity} × ${formatPrice(item.price)}` : ''}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <div className="flex h-9 items-center overflow-hidden rounded-lg border border-line bg-canvas">
          <button
            aria-label={`Disminuir cantidad de ${item.name}`}
            className="h-full w-8 text-base disabled:opacity-40"
            disabled={item.quantity <= 1}
            onClick={() => onQuantity(item.quantity - 1)}
            type="button"
          >
            −
          </button>
          <label className="sr-only" htmlFor={inputId}>
            Cantidad de {item.name}
          </label>
          <input
            className="h-full w-10 border-x border-line bg-transparent text-center text-sm text-ink [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            id={inputId}
            inputMode="numeric"
            min={1}
            onChange={(event) => {
              const quantity = Number(event.target.value)
              if (!Number.isInteger(quantity)) {
                return
              }
              onQuantity(quantity)
            }}
            type="number"
            value={item.quantity}
          />
          <button
            aria-label={`Aumentar cantidad de ${item.name}`}
            className="h-full w-8 text-base disabled:opacity-40"
            disabled={item.quantity >= item.stock}
            onClick={() => onQuantity(item.quantity + 1)}
            type="button"
          >
            +
          </button>
        </div>
        <button
          aria-label={`Quitar ${item.name}`}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted"
          onClick={onRemove}
          type="button"
        >
          <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M4 7h16" strokeLinecap="round" />
            <path d="M9 7V5h6v2" strokeLinejoin="round" />
            <path d="M8 7l1 12h6l1-12" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </Card>
  )
}

export function CartPage() {
  const { items, total, setQuantity, removeItem } = useCart()

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Carrito</h1>
      <CartNotice />
      {items.length === 0 ? (
        <EmptyState>
          <p>El carrito está vacío.</p>
          <Link className="inline-flex h-11 items-center text-base font-medium text-accent" to="/">
            Ir al catálogo
          </Link>
        </EmptyState>
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <CartLine
                item={item}
                key={item.productId}
                onQuantity={(quantity) => setQuantity(item.productId, quantity)}
                onRemove={() => removeItem(item.productId)}
              />
            ))}
          </ul>
          <p className="text-lg font-semibold">Total {formatPrice(total)}</p>
          <Link
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-cta px-4 text-base font-medium text-cta-ink"
            to="/checkout"
          >
            Revisar compra
          </Link>
        </>
      )}
    </main>
  )
}
