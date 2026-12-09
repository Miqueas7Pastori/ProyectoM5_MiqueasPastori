import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CartProvider } from '../features/cart/context/CartContext'
import { LibraryProvider } from '../features/library/context/LibraryContext'
import type { Product } from '../types'
import { HomePage } from './HomePage'

vi.mock('../features/auth/hooks/useAuth', () => ({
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

const bombilla: Product = {
  id: 'bombilla-1',
  name: 'Bombilla de acero',
  description: 'Bombilla',
  price: 8000,
  category: 'Mates',
  imageUrl: '',
  stock: 2,
  createdAt: '2026-12-07T00:00:00.000Z',
  updatedAt: '2026-12-07T00:00:00.000Z',
}

const useProducts = vi.hoisted(() => vi.fn())

vi.mock('../features/catalog/hooks/useProducts', () => ({
  useProducts,
}))

describe('HomePage', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useProducts.mockReturnValue({
      products: [mate, bombilla],
      loading: false,
      error: null,
      category: 'Mates',
      categories: ['Mates'],
      setCategory: vi.fn(),
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('no recorta la lista en cada letra y a los 300 ms matchea el nombre', () => {
    render(
      <MemoryRouter>
        <LibraryProvider>
          <CartProvider>
            <HomePage />
          </CartProvider>
        </LibraryProvider>
      </MemoryRouter>,
    )

    const input = screen.getByLabelText('Buscar por nombre')

    act(() => {
      fireEvent.change(input, { target: { value: 'b' } })
    })
    act(() => {
      fireEvent.change(input, { target: { value: 'bo' } })
    })

    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bombilla de acero' })).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(screen.queryByRole('heading', { name: 'Mate calabaza' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bombilla de acero' })).toBeInTheDocument()
  })

  it('avisa cuando el texto no coincide con ningún nombre', () => {
    render(
      <MemoryRouter>
        <LibraryProvider>
          <CartProvider>
            <HomePage />
          </CartProvider>
        </LibraryProvider>
      </MemoryRouter>,
    )

    const input = screen.getByLabelText('Buscar por nombre')
    act(() => {
      fireEvent.change(input, { target: { value: 'zzzz' } })
    })

    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(screen.getByRole('status')).toHaveTextContent('Ningún producto coincide con esa búsqueda.')
  })
})