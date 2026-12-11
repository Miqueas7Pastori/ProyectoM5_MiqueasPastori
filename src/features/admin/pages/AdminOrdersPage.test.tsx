import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Order, OrderStatus } from '../../../types'
import { formatOrderDate } from '../../orders/formatOrderDate'
import { AdminOrdersPage } from './AdminOrdersPage'

const ordersApi = vi.hoisted(() => ({
  subscribe: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}))

vi.mock('../../orders/services/orderService', () => ({
  subscribeToAdminOrders: (
    status: string,
    onChange: (orders: Order[]) => void,
    onError: (message: string) => void,
  ) => ordersApi.subscribe(status, onChange, onError),
}))

vi.mock('../../orders/services/orderRepository', () => ({
  updateOrderStatus: (orderId: string, status: OrderStatus) => ordersApi.update(orderId, status),
  deleteOrder: (orderId: string) => ordersApi.remove(orderId),
}))

const adaOrder: Order = {
  id: 'ada-order',
  userId: 'ada',
  items: [],
  total: 15000,
  status: 'pending',
  createdAt: '2026-12-08T15:00:00.000Z',
}

const beaOrder: Order = {
  ...adaOrder,
  id: 'bea-order',
  userId: 'bea',
  total: 8000,
  status: 'completed',
  createdAt: '2026-12-01T15:00:00.000Z',
}

function renderPage() {
  return render(
    <MemoryRouter>
      <AdminOrdersPage />
    </MemoryRouter>,
  )
}

describe('órdenes del panel', () => {
  beforeEach(() => {
    ordersApi.subscribe.mockReset()
    ordersApi.update.mockReset()
    ordersApi.remove.mockReset()
    ordersApi.subscribe.mockImplementation(() => () => {})
    ordersApi.update.mockResolvedValue(undefined)
    ordersApi.remove.mockResolvedValue(undefined)
  })

  it('muestra la carga y el error sin tratarlos como lista vacía', () => {
    renderPage()

    expect(screen.getByText('Cargando órdenes…')).toBeInTheDocument()
    expect(screen.queryByText('Todavía no hay órdenes para administrar.')).not.toBeInTheDocument()

    const onError = ordersApi.subscribe.mock.calls[0][2] as (message: string) => void
    act(() => {
      onError('No pudimos leer las órdenes.')
    })

    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos leer las órdenes.')
    expect(screen.queryByText('Todavía no hay órdenes para administrar.')).not.toBeInTheDocument()
  })

  it('avisa cuando no hay órdenes', () => {
    ordersApi.subscribe.mockImplementation((_status: string, onChange: (orders: Order[]) => void) => {
      onChange([])
      return () => {}
    })

    renderPage()

    expect(ordersApi.subscribe).toHaveBeenCalledWith('todas', expect.any(Function), expect.any(Function))
    expect(screen.getByRole('status')).toHaveTextContent('Todavía no hay órdenes para administrar.')
  })

  it('lista cliente, fecha, total y estado, y filtra en la consulta', () => {
    ordersApi.subscribe.mockImplementation((status: string, onChange: (orders: Order[]) => void) => {
      onChange(status === 'completed' ? [beaOrder] : [adaOrder, beaOrder])
      return () => {}
    })

    renderPage()

    expect(screen.getByRole('heading', { name: 'Cliente ada' })).toBeInTheDocument()
    expect(screen.getByText(formatOrderDate(adaOrder.createdAt))).toBeInTheDocument()
    expect(screen.getByText(/15\.000/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Cliente ada' }).closest('li')).toHaveTextContent('Pendiente')
    expect(screen.getByRole('heading', { name: 'Cliente bea' }).closest('li')).toHaveTextContent('Completada')

    fireEvent.change(screen.getByLabelText('Estado'), { target: { value: 'completed' } })

    expect(ordersApi.subscribe).toHaveBeenLastCalledWith('completed', expect.any(Function), expect.any(Function))
    expect(screen.getByRole('heading', { name: 'Cliente bea' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Cliente ada' })).not.toBeInTheDocument()
  })

  it('cambia el estado y, si Firestore falla, lo deja como estaba', async () => {
    ordersApi.subscribe.mockImplementation((_status: string, onChange: (orders: Order[]) => void) => {
      onChange([adaOrder])
      return () => {}
    })
    ordersApi.update.mockRejectedValueOnce(new Error('falló')).mockResolvedValue(undefined)

    renderPage()
    fireEvent.change(screen.getByLabelText('Cambiar estado de ada-order'), { target: { value: 'processing' } })

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cambiar el estado.')
    expect(screen.getByLabelText('Cambiar estado de ada-order')).toHaveValue('pending')
    expect(screen.getByRole('heading', { name: 'Cliente ada' }).closest('li')).toHaveTextContent('Pendiente')

    fireEvent.change(screen.getByLabelText('Cambiar estado de ada-order'), { target: { value: 'processing' } })

    await waitFor(() => {
      expect(ordersApi.update).toHaveBeenLastCalledWith('ada-order', 'processing')
    })
  })

  it('muestra quién compró, los productos y el resto del envío sin datos de tarjeta', () => {
    const order: Order = {
      ...adaOrder,
      items: [{ productId: 'teclado-1', name: 'Teclado mecánico', price: 15000, quantity: 2 }],
      buyer: {
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@patagonix.test',
        phone: '1155554444',
        province: 'Neuquén',
        city: 'San Martín de los Andes',
        postalCode: '8370',
        address: 'Ruta 234 100',
      },
    }
    ordersApi.subscribe.mockImplementation((_status: string, onChange: (orders: Order[]) => void) => {
      onChange([order])
      return () => {}
    })

    renderPage()

    const card = screen.getByRole('heading', { name: 'Ada Lovelace' }).closest('li')
    expect(card).toHaveTextContent(formatOrderDate(order.createdAt))
    expect(card).toHaveTextContent(/15\.000/)
    expect(card).toHaveTextContent('Teclado mecánico × 2')
    expect(card).not.toHaveTextContent('ada@patagonix.test')

    fireEvent.click(screen.getByRole('button', { name: 'Más información' }))

    expect(card).toHaveTextContent('ada@patagonix.test')
    expect(card).toHaveTextContent('1155554444')
    expect(card).toHaveTextContent('Neuquén')
    expect(card).toHaveTextContent('San Martín de los Andes')
    expect(card).toHaveTextContent('8370')
    expect(card).toHaveTextContent('Ruta 234 100')
    expect(card).not.toHaveTextContent(/tarjeta|vencimiento|seguridad/i)
  })

  it('pide confirmación para eliminar y, si Firestore falla, deja la orden', async () => {
    ordersApi.subscribe.mockImplementation((_status: string, onChange: (orders: Order[]) => void) => {
      onChange([adaOrder])
      return () => {}
    })
    ordersApi.remove.mockRejectedValueOnce(new Error('falló')).mockResolvedValue(undefined)

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(ordersApi.remove).not.toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'Cliente ada' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos eliminar la orden.')
    expect(screen.getByRole('heading', { name: 'Cliente ada' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))

    await waitFor(() => {
      expect(ordersApi.remove).toHaveBeenLastCalledWith('ada-order')
    })
  })
})
