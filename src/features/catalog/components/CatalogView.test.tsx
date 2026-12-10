import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { CartProvider } from '../../cart/context/CartContext'
import { LibraryProvider } from '../../library/context/LibraryContext'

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
import type { Product } from '../../../types'
import { CatalogView } from './CatalogView'

const mate: Product = {
  id: 'mate-1',
  name: 'Mate calabaza',
  description: 'Mate de calabaza',
  price: 15000,
  category: 'Mates',
  imageUrl: '',
  stock: 4,
  createdAt: '2026-12-07T00:00:00.000Z',
  updatedAt: '2026-12-07T00:00:00.000Z',
}

describe('CatalogView', () => {
  it('muestra el esqueleto mientras carga', () => {
    render(<CatalogView error={null} loading products={[]} />)

    expect(screen.getByText('Cargando productos…')).toBeInTheDocument()
  })

  it('explica el error sin mostrar una grilla vacía', () => {
    render(<CatalogView error="No pudimos leer los productos." loading={false} products={[]} />)

    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos leer los productos.')
  })

  it('avisa cuando no hay productos', () => {
    render(<CatalogView error={null} loading={false} products={[]} />)

    expect(screen.getByRole('status')).toHaveTextContent('Todavía no hay productos en la tienda.')
  })

  it('distingue el vacío de una categoría', () => {
    render(
      <CatalogView
        emptyMessage="No hay productos en esta categoría."
        error={null}
        loading={false}
        products={[]}
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent('No hay productos en esta categoría.')
  })

  it('muestra nombre, categoría, precio y el placeholder sin foto', () => {
    render(
      <MemoryRouter>
        <LibraryProvider>
          <CartProvider>
            <CatalogView error={null} loading={false} products={[mate]} />
          </CartProvider>
        </LibraryProvider>
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Mate calabaza/ })).toBeInTheDocument()
    expect(screen.getByText('Mates')).toBeInTheDocument()
    expect(screen.getByText(/15\.000/)).toBeInTheDocument()
    expect(screen.getByText('Sin foto')).toBeInTheDocument()
  })
})
