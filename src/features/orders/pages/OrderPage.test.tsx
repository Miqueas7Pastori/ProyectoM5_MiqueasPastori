import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RequireAuth } from '../../auth/components/RequireAuth'
import { LoginPage } from '../../auth/pages/LoginPage'
import type { Order, User } from '../../../types'
import { OrderPage } from './OrderPage'
import { OrdersPage } from './OrdersPage'

const auth = vi.hoisted(() => ({
  state: {
    user: null as User | null,
    loading: false,
    configError: null as string | null,
    profileError: null as string | null,
    register: vi.fn(),
    login: vi.fn(),
    loginWithGoogle: vi.fn(),
    logout: vi.fn(),
  },
}))

const ordersApi = vi.hoisted(() => ({
  subscribeList: vi.fn(),
  subscribeOne: vi.fn(),
}))

vi.mock('../../auth/hooks/useAuth', () => ({
  useAuth: () => auth.state,
}))

vi.mock('../services/orderService', () => ({
  subscribeToUserOrders: (
    userId: string,
    onChange: (orders: Order[]) => void,
    onError: (message: string) => void,
  ) => ordersApi.subscribeList(userId, onChange, onError),
  subscribeToOrder: (
    orderId: string,
    onChange: (order: Order | null) => void,
    onError: (message: string) => void,
  ) => ordersApi.subscribeOne(orderId, onChange, onError),
}))

const ada: User = {
  uid: 'ada',
  email: 'ada@patagonix.test',
  displayName: 'Ada',
  role: 'customer',
  createdAt: '2026-12-07T00:00:00.000Z',
}

const adaOrder: Order = {
  id: 'ada-order',
  userId: 'ada',
  items: [{ productId: 'mate-1', name: 'Mate calabaza', price: 15000, quantity: 2 }],
  total: 30000,
  status: 'pending',
  createdAt: '2026-12-08T15:00:00.000Z',
}

function renderOrders(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth notice="Ingresá para ver tus órdenes." />}>
          <Route path="/ordenes" element={<OrdersPage />} />
          <Route path="/ordenes/:orderId" element={<OrderPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('detalle de una orden', () => {
  beforeEach(() => {
    auth.state.user = ada
    ordersApi.subscribeList.mockReset()
    ordersApi.subscribeOne.mockReset()
    ordersApi.subscribeList.mockImplementation((_userId: string, onChange: (orders: Order[]) => void) => {
      onChange([adaOrder])
      return () => {}
    })
    ordersApi.subscribeOne.mockImplementation((orderId: string, onChange: (order: Order | null) => void) => {
      onChange(orderId === adaOrder.id ? adaOrder : null)
      return () => {}
    })
  })

  it('abre el detalle desde el historial', () => {
    renderOrders('/ordenes')

    fireEvent.click(screen.getByRole('link', { name: /Pendiente/ }))

    expect(screen.getByRole('heading', { name: 'Detalle de la orden' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
    expect(screen.getByText('Cantidad 2')).toBeInTheDocument()
    expect(screen.getAllByText(/15\.000/).length).toBeGreaterThan(0)
    expect(screen.getByText(/Total/)).toHaveTextContent(/30\.000/)
    expect(screen.getByText('Pendiente')).toBeInTheDocument()
    expect(ordersApi.subscribeOne).toHaveBeenCalledWith('ada-order', expect.any(Function), expect.any(Function))
  })

  it('explica un id que no existe', () => {
    renderOrders('/ordenes/no-existe')

    expect(screen.getByRole('status')).toHaveTextContent('No encontramos esa orden.')
    expect(screen.getByRole('link', { name: 'Volver a mis órdenes' })).toHaveAttribute('href', '/ordenes')
    expect(screen.queryByText('Mate calabaza')).not.toBeInTheDocument()
  })

  it('no muestra los ítems si la orden es de otra persona', () => {
    ordersApi.subscribeOne.mockImplementation((_orderId: string, onChange: (order: Order | null) => void) => {
      onChange({
        ...adaOrder,
        userId: 'bea',
        items: [{ productId: 'secreto', name: 'Bombilla secreta', price: 8000, quantity: 1 }],
      })
      return () => {}
    })

    renderOrders('/ordenes/ada-order')

    expect(screen.getByRole('status')).toHaveTextContent('Esa orden no es tuya.')
    expect(screen.queryByText('Bombilla secreta')).not.toBeInTheDocument()
    expect(screen.queryByText(/Total/)).not.toBeInTheDocument()
  })

  it('responde cuando la regla niega la lectura', () => {
    ordersApi.subscribeOne.mockImplementation(
      (_orderId: string, _onChange: (order: Order | null) => void, onError: (message: string) => void) => {
        onError('No pudimos abrir esa orden.')
        return () => {}
      },
    )

    renderOrders('/ordenes/ajena')

    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos abrir esa orden.')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('sin sesión no lee la orden', () => {
    auth.state.user = null
    renderOrders('/ordenes/ada-order')

    expect(screen.getByRole('heading', { name: 'Ingresar' })).toBeInTheDocument()
    expect(ordersApi.subscribeOne).not.toHaveBeenCalled()
  })
})
