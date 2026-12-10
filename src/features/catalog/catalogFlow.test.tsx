import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HomePage } from '../../app/HomePage'
import { CartProvider } from '../cart/context/CartContext'
import { LibraryProvider } from '../library/context/LibraryContext'
import { ProductPage } from './pages/ProductPage'

vi.mock('../auth/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
    loading: false,
    configError: null,
    profileError: null,
    register: vi.fn(),
    login: vi.fn(),
    loginWithGoogle: vi.fn(),
    logout: vi.fn(),
  }),
}))

type CatalogDoc = {
  id: string
  data: Record<string, unknown>
}

type QueryTarget = {
  kind: 'query'
  constraints: Array<{ type: string; field?: string; value?: unknown }>
}

type DocTarget = {
  kind: 'doc'
  id: string
}

const onSnapshot = vi.hoisted(() => vi.fn())
const catalog = vi.hoisted(() => ({
  products: [] as CatalogDoc[],
}))

vi.mock('firebase/firestore', () => ({
  collection: () => ({ kind: 'collection' }),
  doc: (_db: unknown, _name: string, id: string) => ({ kind: 'doc', id }),
  query: (_ref: unknown, ...constraints: QueryTarget['constraints']) => ({ kind: 'query', constraints }),
  where: (field: string, _op: string, value: unknown) => ({ type: 'where', field, value }),
  orderBy: (field: string) => ({ type: 'orderBy', field }),
  limit: (count: number) => ({ type: 'limit', count }),
  startAfter: (cursor: unknown) => ({ type: 'startAfter', cursor }),
  onSnapshot,
}))

vi.mock('../../lib/firebase', () => ({
  firebaseConfigError: null,
  getFirestoreDb: () => ({ kind: 'db' }),
  documentRef: (_name: string, id: string) => ({ kind: 'doc', id }),
}))

const mate: CatalogDoc = {
  id: 'mate-1',
  data: {
    name: 'Mate calabaza',
    description: 'Mate de calabaza curada',
    price: 15000,
    category: 'Mates',
    imageUrl: '',
    stock: 4,
    createdAt: '2026-12-07T00:00:00.000Z',
    updatedAt: '2026-12-07T00:00:00.000Z',
  },
}

const bombilla: CatalogDoc = {
  id: 'bombilla-1',
  data: {
    name: 'Bombilla de acero',
    description: 'Bombilla',
    price: 8000,
    category: 'Bombillas',
    imageUrl: '',
    stock: 2,
    createdAt: '2026-12-07T00:00:00.000Z',
    updatedAt: '2026-12-07T00:00:00.000Z',
  },
}

function emit(target: QueryTarget | DocTarget, onNext: (snapshot: unknown) => void) {
  if (target.kind === 'doc') {
    const found = catalog.products.find((item) => item.id === target.id)
    onNext({
      exists: () => Boolean(found),
      id: target.id,
      data: () => found?.data ?? {},
    })
    return
  }

  const listsCategories = target.constraints.some(
    (constraint) => constraint.type === 'orderBy' && constraint.field === 'category',
  )
  if (listsCategories) {
    onNext({
      docs: catalog.products.map((item) => ({ data: () => item.data })),
    })
    return
  }

  const category = target.constraints.find((constraint) => constraint.type === 'where')?.value
  const visible = category
    ? catalog.products.filter((item) => item.data.category === category)
    : catalog.products

  onNext({
    docs: visible.map((item) => ({ id: item.id, data: () => item.data })),
  })
}

function renderCatalog(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LibraryProvider>
        <CartProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/producto/:productId" element={<ProductPage />} />
        </Routes>
        </CartProvider>
      </LibraryProvider>
    </MemoryRouter>,
  )
}

describe('catálogo con Firestore mockeado', () => {
  beforeEach(() => {
    catalog.products = [mate, bombilla]
    onSnapshot.mockImplementation((target: QueryTarget | DocTarget, onNext: (snapshot: unknown) => void) => {
      emit(target, onNext)
      return vi.fn()
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    onSnapshot.mockReset()
  })

  it('muestra la lista que devuelve el snapshot', () => {
    renderCatalog()

    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bombilla de acero' })).toBeInTheDocument()
  })

  it('avisa cuando el snapshot llega vacío', () => {
    catalog.products = []
    renderCatalog()

    expect(screen.getByRole('status')).toHaveTextContent('Todavía no hay productos en la tienda.')
  })

  it('filtra el nombre en memoria y no vuelve a escuchar Firestore', () => {
    vi.useFakeTimers()
    renderCatalog()
    const callsBeforeTyping = onSnapshot.mock.calls.length

    act(() => {
      fireEvent.change(screen.getByLabelText('Buscar por nombre'), { target: { value: 'zzzz' } })
    })

    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
    expect(onSnapshot).toHaveBeenCalledTimes(callsBeforeTyping)

    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(screen.getByRole('status')).toHaveTextContent('Ningún producto coincide con esa búsqueda.')
    expect(onSnapshot).toHaveBeenCalledTimes(callsBeforeTyping)
  })

  it('abre la ficha desde la grilla', () => {
    renderCatalog()

    fireEvent.click(screen.getByRole('button', { name: /Mate calabaza/ }))

    const dialog = screen.getByRole('dialog', { name: 'Mate calabaza' })
    expect(within(dialog).getByText('Mate de calabaza curada')).toBeInTheDocument()
    expect(within(dialog).getByText('Mates')).toBeInTheDocument()
    expect(within(dialog).getByText(/15\.000/)).toBeInTheDocument()
    expect(within(dialog).getByText('Quedan 4 unidades')).toBeInTheDocument()
    expect(within(dialog).getByText('Sin foto')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Patagonix Gaming' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByText('Mate de calabaza curada')).not.toBeInTheDocument()
  })

  it('explica un id que no existe y vuelve al catálogo', () => {
    renderCatalog('/producto/no-existe')

    expect(screen.getByRole('status')).toHaveTextContent('No encontramos ese producto.')

    fireEvent.click(screen.getByRole('link', { name: 'Volver al catálogo' }))

    expect(screen.getByRole('heading', { name: 'Patagonix Gaming' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
  })
})
