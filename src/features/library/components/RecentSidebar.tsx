import { useState } from 'react'
import type { Product } from '../../../types'
import { ProductDialog } from '../../catalog/components/ProductDialog'
import { useLibrary } from '../context/LibraryContext'
import { savedToProduct } from '../savedProducts'

function RecentThumb({ imageUrl }: { imageUrl: string }) {
  const [failed, setFailed] = useState(false)

  if (!imageUrl || failed) {
    return (
      <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-[10px] text-muted">
        Sin foto
      </span>
    )
  }

  return (
    <img
      alt=""
      className="h-12 w-16 shrink-0 rounded-lg object-cover"
      onError={() => setFailed(true)}
      src={imageUrl}
    />
  )
}

export function RecentSidebar() {
  const { recent } = useLibrary()
  const [selected, setSelected] = useState<Product | null>(null)

  return (
    <aside className="flex h-full flex-col gap-3 rounded-2xl bg-surface p-4 lg:min-h-[22rem]" aria-label="Vistos recientemente">
      <h2 className="text-sm font-semibold">Vistos recientemente</h2>
      {recent.length === 0 ? (
        <p className="text-sm text-muted">Abrí un producto y queda acá.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {recent.map((item) => (
            <li key={item.productId}>
              <button
                className="flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-line bg-canvas p-2 text-left"
                onClick={() => setSelected(savedToProduct(item))}
                type="button"
              >
                <RecentThumb imageUrl={item.imageUrl} />
                <span className="min-w-0 truncate pr-3 text-sm font-medium text-ink">{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {selected ? <ProductDialog onClose={() => setSelected(null)} product={selected} /> : null}
    </aside>
  )
}