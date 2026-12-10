import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Product } from '../../../types'
import { CartProvider } from '../../cart/context/CartContext'
import { LibraryProvider } from '../../library/context/LibraryContext'
import { CatalogView } from '../../catalog/components/CatalogView'
import { subscribeToProducts } from '../../catalog/services/productService'
import { deleteProduct } from './productRepository'

vi.mock('../../auth/hooks/useAuth', () => ({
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

type StoredProduct = {
  id: string
  data: Record<string, unknown>
}

const store = vi.hoisted(() => {
  const products: StoredProduct[] = []
  const listeners: Array<(snapshot: { docs: Array<{ id: string; data: () => Record<string, unknown> }> }) => void> =
    []

  function emit() {
    const snapshot = {
      docs: products.map((product) => ({
        id: product.id,
        data: () => product.data,
      })),
    }
    for (const listener of [...listeners]) {
      listener(snapshot)
    }
  }

  return {
    products,
    listeners,
    emit,
    deleteDoc: vi.fn(async (ref: { name: string; id: string }) => {
      if (ref.name !== 'products') {
        return
      }

      const index = products.findIndex((product) => product.id === ref.id)
      if (index >= 0) {
        products.splice(index, 1)
      }
      emit()
    }),
  }
})

vi.mock('firebase/firestore', () => ({
  addDoc: vi.fn(),
  updateDoc: vi.fn(),
  collection: (_db: unknown, name: string) => ({ kind: 'collection', name }),
  doc: (_db: unknown, name: string, id: string) => ({ kind: 'doc', name, id }),
  query: (ref: unknown) => ({ kind: 'query', ref }),
  where: () => ({ type: 'where' }),
  orderBy: () => ({ type: 'orderBy' }),
  limit: () => ({ type: 'limit' }),
  deleteDoc: (ref: { name: string; id: string }) => store.deleteDoc(ref),
  onSnapshot: (
    _target: unknown,
    onNext: (snapshot: { docs: Array<{ id: string; data: () => Record<string, unknown> }> }) => void,
  ) => {
    store.listeners.push(onNext)
    store.emit()
    return () => {
      store.listeners = store.listeners.filter((listener) => listener !== onNext)
    }
  },
}))

vi.mock('../../../lib/firebase', () => ({
  firebaseConfigError: null,
  getFirestoreDb: () => ({ kind: 'db' }),
  documentRef: (name: string, id: string) => ({ kind: 'doc', name, id }),
}))

const mateData = {
  name: 'Mate calabaza',
  description: 'Mate de calabaza',
  price: 15000,
  category: 'Mates',
  imageUrl: '',
  stock: 4,
  createdAt: '2026-12-07T00:00:00.000Z',
  updatedAt: '2026-12-07T00:00:00.000Z',
}

const bombillaData = {
  ...mateData,
  name: 'Bombilla de acero',
  price: 8000,
  category: 'Bombillas',
}

describe('deleteProduct', () => {
  beforeEach(() => {
    store.products.splice(0, store.products.length)
    store.listeners.splice(0, store.listeners.length)
    store.deleteDoc.mockClear()
    store.products.push({ id: 'mate-1', data: mateData }, { id: 'bombilla-1', data: bombillaData })
  })

  it('borra solo ese producto y el catálogo lo suelta en el snapshot', async () => {
    let visible: Product[] = []
    subscribeToProducts(
      'todas',
      (products) => {
        visible = products
      },
      () => {},
    )

    expect(visible.map((product) => product.name)).toEqual(['Bombilla de acero', 'Mate calabaza'])

    await deleteProduct('mate-1')

    expect(store.deleteDoc).toHaveBeenCalledWith({ kind: 'doc', name: 'products', id: 'mate-1' })
    expect(store.deleteDoc).toHaveBeenCalledTimes(1)
    expect(visible.map((product) => product.id)).toEqual(['bombilla-1'])

    render(
      <MemoryRouter>
        <LibraryProvider>
          <CartProvider>
            <CatalogView error={null} loading={false} products={visible} />
          </CartProvider>
        </LibraryProvider>
      </MemoryRouter>,
    )

    expect(screen.queryByRole('heading', { name: 'Mate calabaza' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bombilla de acero' })).toBeInTheDocument()
  })
})
