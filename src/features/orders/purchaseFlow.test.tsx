import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StoreLayout } from '../../app/StoreLayout'
import { RequireAuth } from '../auth/components/RequireAuth'
import { CartPage } from '../cart/pages/CartPage'
import { CatalogView } from '../catalog/components/CatalogView'
import type { Product } from '../../types'
import { renderWithProviders } from '../../test/renderWithProviders'
import { PAYMENT_SIMULATION_MS } from './simulatePayment'
import { CheckoutPage } from './pages/CheckoutPage'

type FirebaseIdentity = {
  uid: string
  email: string | null
  displayName: string | null
}

const addDoc = vi.hoisted(() => vi.fn(async (_collection: unknown, _order: unknown) => ({ id: 'order-1' })))

const harness = vi.hoisted(() => {
  let listener: ((user: FirebaseIdentity | null) => void) | null = null

  return {
    emit(user: FirebaseIdentity | null) {
      listener?.(user)
    },
    hasListener() {
      return listener !== null
    },
    reset() {
      listener = null
    },
    setListener(next: ((user: FirebaseIdentity | null) => void) | null) {
      listener = next
    },
  }
})

vi.mock('../../lib/firebase', () => ({
  firebaseConfigError: null,
  getFirestoreDb: () => ({ kind: 'db' }),
  documentRef: (name: string, id: string) => ({ kind: 'doc', name, id }),
  prepareFirebaseAuth: vi.fn(async () => ({})),
}))

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_auth: unknown, callback: (user: FirebaseIdentity | null) => void) => {
    harness.setListener(callback)
    return () => harness.setListener(null)
  },
  signOut: vi.fn(async () => {
    harness.emit(null)
  }),
  GoogleAuthProvider: class GoogleAuthProvider {
    setCustomParameters() {
      return undefined
    }
  },
  createUserWithEmailAndPassword: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
}))

vi.mock('../auth/services/userProfile', () => ({
  ensureUserProfile: vi.fn(async (identity: FirebaseIdentity) => ({
    uid: identity.uid,
    email: identity.email ?? '',
    displayName: identity.displayName ?? 'Cliente',
    role: 'customer' as const,
    createdAt: '2026-12-07T00:00:00.000Z',
  })),
}))

vi.mock('firebase/firestore', () => ({
  addDoc,
  collection: (_db: unknown, name: string) => ({ kind: 'collection', name }),
  doc: (_db: unknown, name: string, id: string) => ({ kind: 'doc', name, id }),
  onSnapshot: (target: { kind?: string; name?: string }, onNext: (snapshot: unknown) => void) => {
    if (target?.kind === 'doc' && target.name === 'carts') {
      onNext({ exists: () => false, data: () => ({}) })
    }
    return () => {}
  },
  setDoc: vi.fn(async () => undefined),
  deleteDoc: vi.fn(async () => undefined),
}))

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

function renderShop(path: string) {
  return renderWithProviders(
    <Routes>
      <Route element={<StoreLayout />}>
        <Route path="/" element={<CatalogView error={null} loading={false} products={[mate]} />} />
        <Route path="/carrito" element={<CartPage />} />
        <Route element={<RequireAuth notice="Ingresá para revisar la compra." />}>
          <Route path="/checkout" element={<CheckoutPage />} />
        </Route>
      </Route>
    </Routes>,
    { initialEntries: [path] },
  )
}

async function signIn() {
  await waitFor(() => expect(harness.hasListener()).toBe(true))
  await act(async () => {
    harness.emit({
      uid: 'customer-1',
      email: 'ada@patagonix.test',
      displayName: 'Ada',
    })
  })
  fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
  await waitFor(() => expect(screen.getByRole('link', { name: 'Cuenta' })).toBeInTheDocument())
}

describe('flujo de compra', () => {
  beforeEach(() => {
    harness.reset()
    addDoc.mockClear()
    vi.useRealTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('agrega al carrito, muestra el total, pide la orden y lo vacía', async () => {
    renderShop('/')
    await signIn()

    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }))
    fireEvent.click(screen.getByRole('link', { name: 'Carrito (1)' }))

    expect(screen.getByText(/Total/)).toHaveTextContent(/15\.000/)

    fireEvent.click(screen.getByRole('link', { name: 'Revisar compra' }))
    fireEvent.change(screen.getByLabelText('Nombres'), { target: { value: 'Ada' } })
    fireEvent.change(screen.getByLabelText('Apellidos'), { target: { value: 'Lovelace' } })
    fireEvent.change(screen.getByLabelText('Teléfono'), { target: { value: '1155554444' } })
    fireEvent.change(screen.getByLabelText('Provincia'), { target: { value: 'Neuquén' } })
    fireEvent.change(screen.getByLabelText('Ciudad'), { target: { value: 'San Martín de los Andes' } })
    fireEvent.change(screen.getByLabelText('Código postal'), { target: { value: '8370' } })
    fireEvent.change(screen.getByLabelText('Dirección'), { target: { value: 'Ruta 234 100' } })
    fireEvent.change(screen.getByLabelText('Número de tarjeta'), { target: { value: '4242424242424242' } })
    fireEvent.change(screen.getByLabelText('Fecha de vencimiento'), { target: { value: '12/30' } })
    fireEvent.change(screen.getByLabelText('Código de seguridad'), { target: { value: '123' } })
    fireEvent.change(screen.getByLabelText('Nombre en la tarjeta'), { target: { value: 'Ada Lovelace' } })

    vi.useFakeTimers()
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(PAYMENT_SIMULATION_MS)
    })

    expect(addDoc).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'orders' }),
      expect.objectContaining({
        userId: 'customer-1',
        status: 'pending',
        total: 15000,
        items: [expect.objectContaining({
          productId: 'mate-1',
          name: 'Mate calabaza',
          price: 15000,
          quantity: 1,
          buyer: expect.objectContaining({ firstName: 'Ada', lastName: 'Lovelace', address: 'Ruta 234 100' }),
        })],
      }),
    )
    expect(addDoc.mock.calls[0][1]).not.toHaveProperty('buyer')
    expect(JSON.stringify(addDoc.mock.calls[0][1])).not.toContain('4242')
    expect(screen.getByRole('status')).toHaveTextContent('Pago simulado. El pedido quedó pendiente.')
    expect(screen.getByText('El carrito quedó vacío.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
    expect(screen.getByRole('link', { name: 'Carrito (0)' })).toBeInTheDocument()
  })

  it('con el carrito vacío no confirma', async () => {
    renderShop('/checkout')
    await signIn()

    expect(screen.getByRole('status')).toHaveTextContent('No hay productos para confirmar.')
    expect(screen.queryByRole('button', { name: 'Confirmar compra' })).not.toBeInTheDocument()
    expect(addDoc).not.toHaveBeenCalled()
  })
})
