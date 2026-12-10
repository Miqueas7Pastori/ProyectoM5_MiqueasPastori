import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLibrary } from '../context/LibraryContext'

function RecentThumb({ name, imageUrl }: { name: string; imageUrl: string }) {
  const [failed, setFailed] = useState(false)

  if (!imageUrl || failed) {
    return (
      <span className="flex h-12 w-16 shrink-0 items-center justify-center bg-surface-2 text-[10px] text-muted">
        Sin foto
      </span>
    )
  }

  return (
    <img
      alt=""
      className="h-12 w-16 shrink-0 object-cover"
      onError={() => setFailed(true)}
      src={imageUrl}
    />
  )
}

export function RecentSidebar() {
  const { recent } = useLibrary()

  return (
    <aside className="flex flex-col gap-3 rounded-2xl bg-surface p-4" aria-label="Vistos recientemente">
      <h2 className="text-sm font-semibold">Vistos recientemente</h2>
      {recent.length === 0 ? (
        <p className="text-sm text-muted">Abrí un producto y queda acá.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {recent.map((item) => (
            <li key={item.productId}>
              <Link
                className="flex items-center gap-3 border border-line bg-canvas"
                to={`/producto/${item.productId}`}
              >
                <RecentThumb imageUrl={item.imageUrl} name={item.name} />
                <span className="min-w-0 truncate pr-3 text-sm font-medium text-ink">{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}