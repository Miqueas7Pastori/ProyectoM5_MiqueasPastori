import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { StoreHeader } from '../../../app/StoreHeader'
import { CatalogView } from '../../catalog/components/CatalogView'
import { ProductPage } from '../../catalog/pages/ProductPage'
import type { Product } from '../../../types'
import { LibraryProvider } from '../../library/context/LibraryContext'
import { CartProvider } from '../context/CartContext'
import { CartPage } from './CartPage'

const mate: Product = {
  id: 'mate-1',
  name: 'Mate calabaza',
  description: 'Mate de calabaza curada',
  price: 15000,
  category: 'Mates',
  imageUrl: '',
  stock: 4,
  createdAt: '2026-12-07T00:00:00.000Z',
  updatedAt: '2026-12-07T00:00:00.000Z',
}

vi.mock('../../auth/hooks/useAuth', () => ({
  useAuth: () => ({ user: null, loading: false, logout: vi.fn() }),
}))

vi.mock('../../catalog/hooks/useProduct', () => ({
  useProduct: () => ({ product: mate, loading: false, error: null }),
}))

function Frame({ children }: { children: ReactNode }) {
  return (
    <>
      <StoreHeader />
      {children}
    </>
  )
}

function renderShop(path = '/') {
  return render(
    <LibraryProvider>
    <CartProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route
            path="/"
            element={
              <Frame>
                <CatalogView error={null} loading={false} products={[mate]} />
              </Frame>
            }
          />
          <Route
            path="/producto/:productId"
            element={
              <Frame>
                <ProductPage />
              </Frame>
            }
          />
          <Route
            path="/carrito"
            element={
              <Frame>
                <CartPage />
              </Frame>
            }
          />
        </Routes>
      </MemoryRouter>
    </CartProvider>
    </LibraryProvider>,
  )
}

function openMenu() {
  const button = screen.queryByRole('button', { name: 'Abrir menú' })
  if (button) {
    fireEvent.click(button)
  }
}

describe('carrito en la tienda', () => {
  it('arma el carrito desde la tarjeta, lo edita y muestra el vacío', () => {
    renderShop()

    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }))
    openMenu()
    expect(screen.getByRole('link', { name: 'Carrito (1)' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Carrito (1)' }))
    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
    expect(screen.getByText(/Total/)).toHaveTextContent(/15\.000/)

    fireEvent.change(screen.getByLabelText('Cantidad de Mate calabaza'), { target: { value: '2' } })
    openMenu()
    expect(screen.getByRole('link', { name: 'Carrito (2)' })).toBeInTheDocument()
    expect(screen.getByText(/Total/)).toHaveTextContent(/30\.000/)

    fireEvent.change(screen.getByLabelText('Cantidad de Mate calabaza'), { target: { value: '9' } })
    expect(screen.getByRole('alert')).toHaveTextContent('Solo hay 4 unidades de Mate calabaza.')
    expect(screen.getByLabelText('Cantidad de Mate calabaza')).toHaveValue(2)
    expect(screen.getByText(/Total/)).toHaveTextContent(/30\.000/)

    fireEvent.click(screen.getByRole('button', { name: 'Quitar Mate calabaza' }))
    expect(screen.getByRole('status')).toHaveTextContent('El carrito está vacío.')
    expect(screen.getByRole('link', { name: 'Ir al catálogo' })).toHaveAttribute('href', '/')
    openMenu()
    expect(screen.getByRole('link', { name: 'Carrito (0)' })).toBeInTheDocument()
  })

  it('agrega desde la ficha', () => {
    renderShop('/producto/mate-1')

    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }))

    openMenu()
    expect(screen.getByRole('link', { name: 'Carrito (1)' })).toBeInTheDocument()
  })
})
