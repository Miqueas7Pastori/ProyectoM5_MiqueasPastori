import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { CartItem } from '../../../types'
import { formatPrice } from '../../catalog/components/formatPrice'
import { lineTotal } from '../cartReducer'
import { CartNotice } from './CartNotice'
import { useCart } from '../hooks/useCart'

function productCountLabel(count: number): string {
  return count === 1 ? '1 producto' : `${count} productos`
}

function PreviewThumb({ imageUrl }: { imageUrl: string }) {
  const [failed, setFailed] = useState(false)

  if (!imageUrl || failed) {
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-surface-2 text-[10px] text-muted">
        Sin foto
      </span>
    )
  }

  return (
    <img
      alt=""
      className="h-10 w-10 shrink-0 rounded-md object-cover"
      onError={() => setFailed(true)}
      src={imageUrl}
    />
  )
}

function QuantityControl({ item, onChange, onRemove }: { item: CartItem; onChange: (quantity: number) => void; onRemove: () => void }) {
  return (
    <div className="flex h-10 w-full items-center overflow-hidden rounded-lg border border-line bg-surface">
      <button
        aria-label={`Disminuir cantidad de ${item.name}`}
        className="h-full w-10 shrink-0 text-base disabled:opacity-40"
        disabled={item.quantity <= 1}
        onClick={() => onChange(item.quantity - 1)}
        type="button"
      >
        −
      </button>
      <span
        aria-label={`Cantidad de ${item.name}`}
        className="flex h-full min-w-8 items-center justify-center border-x border-line px-2 text-sm"
      >
        {item.quantity}
      </span>
      <button
        aria-label={`Aumentar cantidad de ${item.name}`}
        className="h-full w-10 shrink-0 text-base disabled:opacity-40"
        disabled={item.quantity >= item.stock}
        onClick={() => onChange(item.quantity + 1)}
        type="button"
      >
        +
      </button>
      <button
        aria-label={`Quitar ${item.name}`}
        className="ml-auto flex h-full w-10 shrink-0 items-center justify-center border-l border-line text-muted"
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
  )
}

export function CartPreview() {
  const { items, unitCount, total, setQuantity, removeItem } = useCart()

  return (
    <aside className="flex h-full w-full flex-col gap-4 rounded-2xl bg-surface p-4 lg:min-h-[26rem]" aria-label="Vista previa del carrito">
      <p className="text-sm font-semibold">{productCountLabel(unitCount)}</p>
      {items.length > 0 ? (
        <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
          {items.map((item) => (
            <li className="flex flex-col gap-2 rounded-2xl border border-line bg-canvas p-2" key={item.productId}>
              <div className="flex items-center gap-2">
                <PreviewThumb imageUrl={item.imageUrl ?? ''} />
                <span className="min-w-0 flex-1 truncate text-sm text-ink">{item.name}</span>
                <span className="shrink-0 text-sm font-medium text-ink">{formatPrice(lineTotal(item))}</span>
              </div>
              <QuantityControl
                item={item}
                onChange={(quantity) => setQuantity(item.productId, quantity)}
                onRemove={() => removeItem(item.productId)}
              />
            </li>
          ))}
        </ul>
      ) : null}
      <CartNotice />
      <p className="mt-auto text-sm text-muted">Subtotal {formatPrice(total)}</p>
      <Link
        className="inline-flex h-11 items-center justify-center rounded-lg bg-cta px-4 text-sm font-medium text-cta-ink"
        to="/carrito"
      >
        Ir al carrito
      </Link>
    </aside>
  )
}
