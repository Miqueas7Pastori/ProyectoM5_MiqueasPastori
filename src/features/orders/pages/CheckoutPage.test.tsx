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

function fillCheckout() {
  fireEvent.change(screen.getByLabelText('Nombres'), { target: { value: 'Ada' } })
  fireEvent.change(screen.getByLabelText('Apellidos'), { target: { value: 'Lovelace' } })
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@patagonix.test' } })
  fireEvent.change(screen.getByLabelText('Teléfono'), { target: { value: '1155554444' } })
  fireEvent.change(screen.getByLabelText('Provincia'), { target: { value: 'Neuquén' } })
  fireEvent.change(screen.getByLabelText('Ciudad'), { target: { value: 'San Martín de los Andes' } })
  fireEvent.change(screen.getByLabelText('Código postal'), { target: { value: '8370' } })
  fireEvent.change(screen.getByLabelText('Dirección'), { target: { value: 'Ruta 234 100' } })
  fireEvent.change(screen.getByLabelText('Número de tarjeta'), { target: { value: '4242424242424242' } })
  fireEvent.change(screen.getByLabelText('Fecha de vencimiento'), { target: { value: '12/30' } })
  fireEvent.change(screen.getByLabelText('Código de seguridad'), { target: { value: '123' } })
  fireEvent.change(screen.getByLabelText('Nombre en la tarjeta'), { target: { value: 'Ada Lovelace' } })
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
    expect(screen.queryByLabelText('Nombres')).not.toBeInTheDocument()
  })

  it('muestra el resumen del carrito y valida el contacto', () => {
    auth.state.user = customer
    renderCheckout()

    fireEvent.click(screen.getByRole('button', { name: 'Sumar mate' }))

    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
    expect(screen.getByText(/Total/)).toHaveTextContent(/15\.000/)
    expect(screen.getByLabelText('Número de tarjeta')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }))

    expect(screen.getByText('Ingresá los nombres.')).toBeInTheDocument()
    expect(screen.getByText('Ingresá el teléfono.')).toBeInTheDocument()
    expect(orders.create).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'hola' } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }))

    expect(screen.getByText('El email no tiene un formato válido.')).toBeInTheDocument()
    expect(orders.create).not.toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'Mate calabaza' })).toBeInTheDocument()
  })

  it('escribe la orden pendiente y después vacía el carrito', async () => {
    vi.useFakeTimers()
    auth.state.user = customer
    renderCheckout()
    fireEvent.click(screen.getByRole('button', { name: 'Sumar mate' }))
    fillCheckout()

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
      }),
    )
    expect(JSON.stringify(orders.create.mock.calls[0][0])).not.toContain('4242')
    expect(JSON.stringify(orders.create.mock.calls[0][0])).not.toContain('"123"')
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
    fillCheckout()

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
