import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RequireAuth } from '../../auth/components/RequireAuth'
import { LoginPage } from '../../auth/pages/LoginPage'
import { CartProvider } from '../../cart/context/CartContext'
import { useCart } from '../../cart/hooks/useCart'
import type { User } from '../../../types'
import { PAYMENT_SIMULATION_MS } from '../simulatePayment'
import { CheckoutPage } from './CheckoutPage'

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

vi.mock('../../auth/hooks/useAuth', () => ({
  useAuth: () => auth.state,
}))

const orders = vi.hoisted(() => ({
  create: vi.fn<(order: unknown) => Promise<string>>(async () => 'order-1'),
}))

vi.mock('../services/orderRepository', () => ({
  createOrder: (order: unknown) => orders.create(order),
}))

const customer: User = {
  uid: 'customer-1',
  email: 'ada@patagonix.test',
  displayName: 'Ada',
  role: 'customer',
  createdAt: '2026-12-07T00:00:00.000Z',
}

function SeedMate() {
  const { addItem } = useCart()

  return (
    <button
      onClick={() =>
        addItem({
          productId: 'mate-1',
          name: 'Mate calabaza',
          price: 15000,
          quantity: 1,
          stock: 4,
        })
      }
      type="button"
    >
      Sumar mate
    </button>
  )
}

function renderCheckout(path: string | { pathname: string; state?: unknown } = '/checkout') {
  return render(
    <CartProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<h1>Catálogo</h1>} />
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth notice="Ingresá para revisar la compra." />}>
            <Route
              path="/checkout"
              element={
                <>
                  <SeedMate />
                  <CheckoutPage />
                </>
              }
            />
          </Route>
        </Routes>
      </MemoryRouter>
    </CartProvider>,
  )
}

function fillRecipient() {
  fireEvent.change(screen.getByLabelText('Nombre de quien recibe'), { target: { value: 'Ada' } })
  fireEvent.change(screen.getByLabelText('Email o teléfono'), { target: { value: 'ada@patagonix.test' } })
}

describe('revisión de la compra', () => {
  beforeEach(() => {
    auth.state.user = null
    orders.create.mockReset()
    orders.create.mockResolvedValue('order-1')
    vi.useRealTimers()
  })

  it('sin sesión manda al login y no deja confirmar', () => {
    renderCheckout('/checkout')

    expect(screen.getByRole('heading', { name: 'Ingresar' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Ingresá para revisar la compra.')
    expect(screen.queryByRole('button', { name: 'Confirmar compra' })).not.toBeInTheDocument()
  })

  it('con sesión vuelve al checkout', () => {
    auth.state.user = customer

    renderCheckout({ pathname: '/login', state: { from: '/checkout' } })

    expect(screen.getByRole('heading', { name: 'Revisar compra' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('No hay productos para confirmar.')
  })

  it('con el carrito vacío no ofrece confirmar', () => {
    auth.state.user = customer
    renderCheckout()

    expect(screen.getByRole('status')).toHaveTextContent('No hay productos para confirmar.')
    expect(screen.getByRole('link', { name: 'Ir al catálogo' })).toHaveAttribute('href', '/')
    expect(screen.queryByRole('button', { name: 'Confirmar compra' })).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Nombre de quien recibe')).not.toBeInTheDocument()
  })

  it('muestra el resumen del carrito y valida el contacto', () => {
    auth.state.user = customer
    renderCheckout()

    fireEvent.click(screen.getByRole('button', { name: 'Sumar mate' }))

    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
    expect(screen.getByText(/Total/)).toHaveTextContent(/15\.000/)
    expect(screen.queryByLabelText(/tarjeta/i)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }))

    expect(screen.getByText('Ingresá el nombre de quien recibe.')).toBeInTheDocument()
    expect(screen.getByText('Ingresá un email o un teléfono.')).toBeInTheDocument()
    expect(orders.create).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText('Nombre de quien recibe'), { target: { value: 'Ada' } })
    fireEvent.change(screen.getByLabelText('Email o teléfono'), { target: { value: 'hola' } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }))

    expect(screen.getByText('El contacto tiene que ser un email o un teléfono.')).toBeInTheDocument()
    expect(orders.create).not.toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
  })

  it('escribe la orden pendiente y después vacía el carrito', async () => {
    vi.useFakeTimers()
    auth.state.user = customer
    renderCheckout()
    fireEvent.click(screen.getByRole('button', { name: 'Sumar mate' }))
    fillRecipient()

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }))

    expect(screen.getByRole('status')).toHaveTextContent('Procesando el pago…')
    expect(orders.create).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Procesando…' })).toBeDisabled()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(PAYMENT_SIMULATION_MS)
    })

    expect(orders.create).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'customer-1',
        status: 'pending',
        total: 15000,
        items: [{ productId: 'mate-1', name: 'Mate calabaza', price: 15000, quantity: 1 }],
      }),
    )
    expect(screen.getByRole('status')).toHaveTextContent('Pago simulado. El pedido quedó pendiente.')
    expect(screen.getByText('El carrito quedó vacío.')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Mate calabaza' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Confirmar compra' })).not.toBeInTheDocument()
  })

  it('si la orden no se escribe, el carrito sigue y se ve el error', async () => {
    vi.useFakeTimers()
    orders.create.mockRejectedValue(new Error('permission-denied'))
    auth.state.user = customer
    renderCheckout()
    fireEvent.click(screen.getByRole('button', { name: 'Sumar mate' }))
    fillRecipient()

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }))

    await act(async () => {
      await vi.advanceTimersByTimeAsync(PAYMENT_SIMULATION_MS)
    })

    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos registrar el pedido. El carrito sigue igual.')
    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
    expect(screen.getByText(/Total/)).toHaveTextContent(/15\.000/)
    expect(screen.getByRole('button', { name: 'Confirmar compra' })).toBeEnabled()
  })
})
