import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Product } from '../../../types'
import { CartProvider } from '../../cart/context/CartContext'
import { LibraryProvider } from '../../library/context/LibraryContext'
import { CatalogView } from '../../catalog/components/CatalogView'
import { toProduct } from '../../catalog/services/productService'
import { AdminProductsPage } from './AdminProductsPage'
import { ProductCreatePage } from './ProductCreatePage'
import { ProductEditPage } from './ProductEditPage'
import { ImageUploadError } from '../services/uploadProductImage'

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

const repository = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
}))

const catalog = vi.hoisted(() => ({
  mate: {
    id: 'mate-1',
    name: 'Mate calabaza',
    description: 'Mate de calabaza',
    price: 15000,
    category: 'Mates',
    imageUrl: 'https://cdn.example/mate.jpg',
    stock: 4,
    createdAt: '2026-12-07T00:00:00.000Z',
    updatedAt: '2026-12-07T00:00:00.000Z',
  },
}))

const uploads = vi.hoisted(() => ({
  send: vi.fn(),
}))

vi.mock('../services/uploadProductImage', () => ({
  uploadProductImage: (file: File) => uploads.send(file),
  ImageUploadError: class ImageUploadError extends Error {
    constructor(message: string) {
      super(message)
      this.name = 'ImageUploadError'
    }
  },
}))

vi.mock('../services/productRepository', () => ({
  createProduct: (...args: unknown[]) => repository.create(...args),
  updateProduct: (...args: unknown[]) => repository.update(...args),
}))

vi.mock('../../catalog/services/productService', async () => {
  const actual = await vi.importActual<typeof import('../../catalog/services/productService')>(
    '../../catalog/services/productService',
  )

  return {
    ...actual,
    subscribeToAdminProducts: (onChange: (products: Product[]) => void) => {
      onChange([])
      return () => {}
    },
    subscribeToProduct: (id: string, onChange: (product: Product | null) => void) => {
      onChange(id === 'mate-1' ? catalog.mate : null)
      return () => {}
    },
  }
})

function renderPanel(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/panel/productos" element={<AdminProductsPage />} />
        <Route path="/panel/productos/nuevo" element={<ProductCreatePage />} />
        <Route path="/panel/productos/:productId/editar" element={<ProductEditPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

function fillCreateForm() {
  fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Mate calabaza' } })
  fireEvent.change(screen.getByLabelText('Descripción'), { target: { value: 'Curado' } })
  fireEvent.change(screen.getByLabelText('Precio'), { target: { value: '15000' } })
  fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: 'Mates' } })
  fireEvent.change(screen.getByLabelText('Stock'), { target: { value: '4' } })
}

describe('formulario de producto', () => {
  beforeEach(() => {
    repository.create.mockReset()
    repository.update.mockReset()
    repository.create.mockResolvedValue('nuevo-1')
    repository.update.mockResolvedValue(undefined)
    uploads.send.mockReset()
  })

  it('no escribe si el nombre, el precio o el stock no sirven', () => {
    renderPanel('/panel/productos/nuevo')

    fireEvent.change(screen.getByLabelText('Precio'), { target: { value: '0' } })
    fireEvent.change(screen.getByLabelText('Stock'), { target: { value: '1.5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }))

    expect(screen.getByText('Ingresá el nombre.')).toBeInTheDocument()
    expect(screen.getByText('El precio tiene que ser mayor a cero.')).toBeInTheDocument()
    expect(screen.getByText('El stock tiene que ser un entero mayor o igual a cero.')).toBeInTheDocument()
    expect(repository.create).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Foto')).toBeInTheDocument()
  })

  it('crea el producto con imageUrl vacío y vuelve al listado', async () => {
    renderPanel('/panel/productos/nuevo')
    fillCreateForm()
    fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }))

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Productos' })).toBeInTheDocument()
    })

    expect(screen.getByText('Producto creado.')).toBeInTheDocument()
    const created = repository.create.mock.calls[0][0] as Record<string, unknown>
    expect(created).toMatchObject({
      name: 'Mate calabaza',
      description: 'Curado',
      price: 15000,
      category: 'Mates',
      stock: 4,
      imageUrl: '',
    })
    expect(created.createdAt).toEqual(created.updatedAt)

    const product = toProduct('nuevo-1', created)
    render(
      <MemoryRouter>
        <LibraryProvider>
          <CartProvider>
            <CatalogView error={null} loading={false} products={[product]} />
          </CartProvider>
        </LibraryProvider>
      </MemoryRouter>,
    )

    expect(screen.getAllByRole('heading', { name: 'Mate calabaza' }).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/15\.000/).length).toBeGreaterThan(0)
  })

  it('muestra el error y se queda en el formulario si la escritura falla', async () => {
    repository.create.mockRejectedValue(new Error('falló'))
    renderPanel('/panel/productos/nuevo')
    fillCreateForm()
    fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos guardar el producto.')
    expect(screen.getByRole('heading', { name: 'Nuevo producto' })).toBeInTheDocument()
  })

  it('edita sin tocar imageUrl', async () => {
    renderPanel('/panel/productos/mate-1/editar')

    expect(await screen.findByLabelText('Nombre')).toHaveValue('Mate calabaza')
    fireEvent.change(screen.getByLabelText('Precio'), { target: { value: '16000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }))

    await waitFor(() => {
      expect(screen.getByText('Producto actualizado.')).toBeInTheDocument()
    })

    const updated = repository.update.mock.calls[0][1] as Record<string, unknown>
    expect(repository.update.mock.calls[0][0]).toBe('mate-1')
    expect(updated).toMatchObject({
      name: 'Mate calabaza',
      description: 'Mate de calabaza',
      price: 16000,
      category: 'Mates',
      stock: 4,
    })
    expect(updated).not.toHaveProperty('imageUrl')
    expect(updated).not.toHaveProperty('createdAt')
  })

  it('avisa si el id no existe', async () => {
    renderPanel('/panel/productos/otro/editar')

    expect(await screen.findByRole('status')).toHaveTextContent('No encontramos ese producto.')
    expect(repository.update).not.toHaveBeenCalled()
  })

  it('sube la foto y la tienda muestra esa url', async () => {
    const imageUrl = 'https://patagonix.s3.sa-east-1.amazonaws.com/products/mate.png'
    uploads.send.mockResolvedValue(imageUrl)
    renderPanel('/panel/productos/nuevo')
    fillCreateForm()
    fireEvent.change(screen.getByLabelText('Foto'), {
      target: { files: [new File(['foto'], 'mate.png', { type: 'image/png' })] },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }))

    await waitFor(() => {
      expect(repository.create).toHaveBeenCalled()
    })

    const created = repository.create.mock.calls[0][0] as Record<string, unknown>
    expect(created.imageUrl).toBe(imageUrl)

    const product = toProduct('nuevo-1', created)
    render(
      <MemoryRouter>
        <LibraryProvider>
          <CartProvider>
            <CatalogView error={null} loading={false} products={[product]} />
          </CartProvider>
        </LibraryProvider>
      </MemoryRouter>,
    )

    expect(screen.getByRole('img', { name: 'Mate calabaza' })).toHaveAttribute('src', imageUrl)
  })

  it('un archivo que no es imagen no pide la URL ni escribe', () => {
    renderPanel('/panel/productos/nuevo')
    fillCreateForm()
    fireEvent.change(screen.getByLabelText('Foto'), {
      target: { files: [new File(['nota'], 'nota.txt', { type: 'text/plain' })] },
    })

    expect(screen.getByRole('alert')).toHaveTextContent('Elegí una imagen JPEG, PNG, WebP o GIF.')

    fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }))

    expect(uploads.send).not.toHaveBeenCalled()
    expect(repository.create).not.toHaveBeenCalled()
  })

  it('si la function o el PUT fallan, el producto no se guarda', async () => {
    uploads.send.mockRejectedValue(new ImageUploadError('No pudimos preparar la subida.'))
    renderPanel('/panel/productos/nuevo')
    fillCreateForm()
    fireEvent.change(screen.getByLabelText('Foto'), {
      target: { files: [new File(['foto'], 'mate.png', { type: 'image/png' })] },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos preparar la subida.')
    expect(repository.create).not.toHaveBeenCalled()

    uploads.send.mockRejectedValue(new ImageUploadError('No pudimos subir la imagen.'))
    fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos subir la imagen.')
    expect(repository.create).not.toHaveBeenCalled()
  })

  it('en una edición, la foto nueva entra en el update', async () => {
    const imageUrl = 'https://patagonix.s3.sa-east-1.amazonaws.com/products/mate-nueva.png'
    uploads.send.mockResolvedValue(imageUrl)
    renderPanel('/panel/productos/mate-1/editar')

    expect(await screen.findByLabelText('Nombre')).toHaveValue('Mate calabaza')
    fireEvent.change(screen.getByLabelText('Foto'), {
      target: { files: [new File(['foto'], 'mate.png', { type: 'image/png' })] },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }))

    await waitFor(() => {
      expect(repository.update).toHaveBeenCalled()
    })

    const updated = repository.update.mock.calls[0][1] as Record<string, unknown>
    expect(updated.imageUrl).toBe(imageUrl)
    expect(updated).not.toHaveProperty('createdAt')
  })
})
