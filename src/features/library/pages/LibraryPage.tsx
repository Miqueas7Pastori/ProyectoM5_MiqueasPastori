import { Link } from 'react-router-dom'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { useLibrary } from '../context/LibraryContext'
import { SavedProductList } from '../components/SavedProductList'

type LibraryPageProps = {
  list: 'recent' | 'favorites'
}

const copy = {
  recent: {
    title: 'Vistos recientemente',
    empty: 'Todavía no abriste ningún producto.',
  },
  favorites: {
    title: 'Favoritos',
    empty: 'Todavía no has marcado ningún producto como favorito',
  },
} as const

export function LibraryPage({ list }: LibraryPageProps) {
  const { recent, favorites, error } = useLibrary()
  const text = copy[list]
  const items = list === 'recent' ? recent : favorites

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8">
      <Link className="inline-flex h-11 items-center text-base font-medium text-accent" to="/">
        Volver al catálogo
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">{text.title}</h1>
      {error ? <ErrorMessage>{error}</ErrorMessage> : null}
      <SavedProductList emptyMessage={text.empty} items={items} />
    </main>
  )
}
