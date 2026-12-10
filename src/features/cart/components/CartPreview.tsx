import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../../catalog/components/formatPrice'
import { useCart } from '../hooks/useCart'

const DETAIL_LIMIT = 3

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

export function CartPreview() {
  const { items, unitCount, total } = useCart()
  const showProducts = items.length > 0 && items.length <= DETAIL_LIMIT

  return (
    <aside className="flex w-full flex-col gap-4 rounded-2xl bg-surface p-4" aria-label="Vista previa del carrito">
      <p className="text-sm font-semibold">{productCountLabel(unitCount)}</p>
      {showProducts ? (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li className="flex items-center gap-3" key={item.productId}>
              <PreviewThumb imageUrl={item.imageUrl ?? ''} />
              <span className="shrink-0 text-sm font-medium text-ink">{formatPrice(item.price)}</span>
              <span className="min-w-0 truncate text-sm text-ink">{item.name}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="text-sm text-muted">Subtotal {formatPrice(total)}</p>
      <Link
        className="inline-flex h-11 items-center justify-center rounded-lg bg-cta px-4 text-sm font-medium text-cta-ink"
        to="/carrito"
      >
        Ir al carrito
      </Link>
    </aside>
  )
}
