import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Product } from '../../../types'
import { AdminProductsPage } from './AdminProductsPage'

const productsApi = vi.hoisted(() => ({
  subscribe: vi.fn(),
}))

const repository = vi.hoisted(() => ({
  remove: vi.fn(),
}))

vi.mock('../../catalog/services/productService', () => ({
  subscribeToAdminProducts: (
    onChange: (products: Product[]) => void,
    onError: (message: string) => void,
  ) => productsApi.subscribe(onChange, onError),
}))

vi.mock('../services/productRepository', () => ({
  deleteProduct: (productId: string) => repository.remove(productId),
}))

const mate: Product = {
  id: 'mate-1',
  name: 'Mate calabaza',
  description: 'Mate de calabaza curada',
  price: 15000,
  category: 'Mates',
  imageUrl: 'https://cdn.example/mate.jpg',
  stock: 4,
  createdAt: '2026-12-07T00:00:00.000Z',
  updatedAt: '2026-12-07T00:00:00.000Z',
}

const bombilla: Product = {
  ...mate,
  id: 'bombilla-1',
  name: 'Bombilla de acero',
  price: 8000,
  category: 'Bombillas',
  imageUrl: '   ',
  stock: 0,
}

function renderPage() {
  return render(
    <MemoryRouter>
      <AdminProductsPage />
    </MemoryRouter>,
  )
}

describe('productos del panel', () => {
  beforeEach(() => {
    productsApi.subscribe.mockReset()
    productsApi.subscribe.mockImplementation(() => () => {})
    repository.remove.mockReset()
    repository.remove.mockResolvedValue(undefined)
  })

  it('muestra la carga y el error sin tratarlos como lista vacía', () => {
    renderPage()

    expect(screen.getByText('Cargando productos…')).toBeInTheDocument()
    expect(screen.queryByText('Todavía no hay productos para administrar.')).not.toBeInTheDocument()

    const onError = productsApi.subscribe.mock.calls[0][1] as (message: string) => void
    act(() => {
      onError('No pudimos leer los productos.')
    })

    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos leer los productos.')
    expect(screen.queryByText('Todavía no hay productos para administrar.')).not.toBeInTheDocument()
  })

  it('avisa cuando no hay productos', () => {
    productsApi.subscribe.mockImplementation((onChange: (products: Product[]) => void) => {
      onChange([])
      return () => {}
    })

    renderPage()

    expect(screen.getByRole('status')).toHaveTextContent('Todavía no hay productos para administrar.')
  })

  it('lista nombre, precio, categoría, stock e imagen, y deja editar', () => {
    productsApi.subscribe.mockImplementation((onChange: (products: Product[]) => void) => {
      onChange([mate, bombilla])
      return () => {}
    })

    renderPage()

    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Mate calabaza' })).toHaveAttribute('src', mate.imageUrl)
    expect(screen.getByText(/15\.000/)).toBeInTheDocument()
    expect(screen.getByText(/Mates/)).toBeInTheDocument()
    expect(screen.getByText(/Stock 4/)).toBeInTheDocument()
    expect(screen.getAllByText('Mate de calabaza curada').length).toBeGreaterThan(0)

    expect(screen.getByRole('heading', { name: 'Bombilla de acero' })).toBeInTheDocument()
    expect(screen.getByText(/8\.000/)).toBeInTheDocument()
    expect(screen.getByText(/Bombillas/)).toBeInTheDocument()
    expect(screen.getByText(/Stock 0/)).toBeInTheDocument()
    expect(screen.getByText('Sin foto')).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'Nuevo producto' })).toHaveAttribute('href', '/panel/productos/nuevo')
    expect(screen.getAllByRole('link', { name: 'Editar' })[0]).toHaveAttribute(
      'href',
      '/panel/productos/mate-1/editar',
    )
    expect(screen.getAllByRole('link', { name: 'Editar' })[1]).toHaveAttribute(
      'href',
      '/panel/productos/bombilla-1/editar',
    )
    const removeButtons = screen.getAllByRole('button', { name: 'Eliminar' })
    expect(removeButtons).toHaveLength(2)
    for (const button of removeButtons) {
      expect(button).toBeEnabled()
    }
  })

  it('cancelar deja el producto en la lista', () => {
    productsApi.subscribe.mockImplementation((onChange: (products: Product[]) => void) => {
      onChange([mate, bombilla])
      return () => {}
    })

    renderPage()
    fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0])
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(repository.remove).not.toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument()
  })

  it('confirmar borra y la lista espera el próximo snapshot', async () => {
    let publish: (products: Product[]) => void = () => {}
    productsApi.subscribe.mockImplementation((onChange: (products: Product[]) => void) => {
      publish = onChange
      onChange([mate, bombilla])
      return () => {}
    })
    repository.remove.mockImplementation(async () => {
      publish([bombilla])
    })

    renderPage()
    fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0])
    fireEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))

    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'Mate calabaza' })).not.toBeInTheDocument()
    })
    expect(repository.remove).toHaveBeenCalledWith('mate-1')
    expect(screen.getByRole('heading', { name: 'Bombilla de acero' })).toBeInTheDocument()
  })

  it('si Firestore rechaza el borrado, el producto sigue', async () => {
    productsApi.subscribe.mockImplementation((onChange: (products: Product[]) => void) => {
      onChange([mate])
      return () => {}
    })
    repository.remove.mockRejectedValue(new Error('falló'))

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos eliminar el producto.')
    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
  })
})
