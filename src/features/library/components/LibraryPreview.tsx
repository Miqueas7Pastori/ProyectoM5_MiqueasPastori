import { Link } from 'react-router-dom'
import { useLibrary } from '../context/LibraryContext'
import type { SavedProduct } from '../savedProducts'

function Preview({ title, href, items }: { title: string; href: string; items: SavedProduct[] }) {
  if (items.length === 0) {
    return null
  }

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Link className="text-sm font-medium text-teal-800" to={href}>
          Ver lista
        </Link>
      </div>
      <ul className="flex flex-col gap-1">
        {items.slice(0, 4).map((item) => (
          <li className="text-base text-stone-700" key={item.productId}>
            <Link to={`/producto/${item.productId}`}>{item.name}</Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function LibraryPreview() {
  const { recent, favorites } = useLibrary()

  return (
    <>
      <Preview href="/vistos" items={recent} title="Vistos recientemente" />
      <Preview href="/favoritos" items={favorites} title="Favoritos" />
    </>
  )
}
