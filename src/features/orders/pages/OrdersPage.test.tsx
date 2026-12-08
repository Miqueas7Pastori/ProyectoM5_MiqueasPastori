import { act, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RequireAuth } from '../../auth/components/RequireAuth'
import { LoginPage } from '../../auth/pages/LoginPage'
import type { Order, User } from '../../../types'
import { formatOrderDate } from '../formatOrderDate'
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
  subscribe: vi.fn(),
}))

vi.mock('../../auth/hooks/useAuth', () => ({
  useAuth: () => auth.state,
}))

vi.mock('../services/orderService', () => ({
  subscribeToUserOrders: (userId: string, onChange: (orders: Order[]) => void, onError: (message: string) => void) =>
    ordersApi.subscribe(userId, onChange, onError),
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
  items: [],
  total: 15000,
  status: 'pending',
  createdAt: '2026-12-08T15:00:00.000Z',
}

function renderOrders() {
  return render(
    <MemoryRouter initialEntries={['/ordenes']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth notice="Ingresá para ver tus órdenes." />}>
          <Route path="/ordenes" element={<OrdersPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('Mis órdenes', () => {
  beforeEach(() => {
    auth.state.user = null
    ordersApi.subscribe.mockReset()
    ordersApi.subscribe.mockImplementation(() => () => {})
  })

  it('sin sesión no consulta órdenes y manda al login', () => {
    renderOrders()

    expect(screen.getByRole('heading', { name: 'Ingresar' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Ingresá para ver tus órdenes.')
    expect(ordersApi.subscribe).not.toHaveBeenCalled()
    expect(screen.queryByRole('heading', { name: 'Mis órdenes' })).not.toBeInTheDocument()
  })

  it('muestra fecha, total y estado de la compra de esa persona', () => {
    auth.state.user = ada
    ordersApi.subscribe.mockImplementation((userId: string, onChange: (orders: Order[]) => void) => {
      if (userId === 'ada') {
        onChange([adaOrder])
      }
      return () => {}
    })

    renderOrders()

    expect(ordersApi.subscribe).toHaveBeenCalledWith('ada', expect.any(Function), expect.any(Function))
    expect(screen.getByRole('heading', { name: formatOrderDate(adaOrder.createdAt) })).toBeInTheDocument()
    expect(screen.getByText(/Total/)).toHaveTextContent(/15\.000/)
    expect(screen.getByText('Pendiente')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Pendiente/ })).toHaveAttribute('href', '/ordenes/ada-order')
  })

  it('avisa cuando todavía no hay compras', () => {
    auth.state.user = ada
    ordersApi.subscribe.mockImplementation((_userId: string, onChange: (orders: Order[]) => void) => {
      onChange([])
      return () => {}
    })

    renderOrders()

    expect(screen.getByRole('status')).toHaveTextContent('Todavía no tenés compras.')
  })

  it('muestra la carga y el error', () => {
    auth.state.user = ada
    renderOrders()

    expect(screen.getByText('Cargando tus órdenes…')).toBeInTheDocument()
    expect(screen.queryByText('Todavía no tenés compras.')).not.toBeInTheDocument()

    const onError = ordersApi.subscribe.mock.calls[0][2] as (message: string) => void
    act(() => {
      onError('No pudimos leer tus órdenes.')
    })

    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos leer tus órdenes.')
    expect(screen.queryByText('Todavía no tenés compras.')).not.toBeInTheDocument()
  })
})
