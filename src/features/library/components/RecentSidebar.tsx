import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLibrary } from '../context/LibraryContext'

function RecentThumb({ name, imageUrl }: { name: string; imageUrl: string }) {
  const [failed, setFailed] = useState(false)

  if (!imageUrl || failed) {
    return (
      <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-md bg-surface-2 text-[10px] text-muted">
        Sin foto
      </span>
    )
  }

  return (
    <img
      alt=""
      className="h-12 w-16 shrink-0 rounded-md object-cover"
      onError={() => setFailed(true)}
      src={imageUrl}
    />
  )
}

export function RecentSidebar() {
  const { recent } = useLibrary()

  return (
    <aside className="flex flex-col gap-3" aria-label="Vistos recientemente">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-wide">Vistos recientemente</h2>
        <Link className="text-sm font-medium text-accent" to="/vistos">
          Ver lista
        </Link>
      </div>
      {recent.length === 0 ? (
        <p className="text-sm text-muted">Abrí un producto y queda acá.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {recent.map((item) => (
            <li key={item.productId}>
              <Link
                className="flex items-center gap-3 rounded-lg border border-line bg-surface p-2"
                to={`/producto/${item.productId}`}
              >
                <RecentThumb imageUrl={item.imageUrl} name={item.name} />
                <span className="min-w-0 truncate text-sm font-medium text-ink">{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}