import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '../../../types'
import { OrdersPage } from '../../orders/pages/OrdersPage'
import { updateOrderStatus } from '../../orders/services/orderRepository'
import { AdminOrdersPage } from './AdminOrdersPage'

const ada: User = {
  uid: 'ada',
  email: 'ada@patagonix.test',
  displayName: 'Ada',
  role: 'customer',
  createdAt: '2026-12-07T00:00:00.000Z',
}

type StoredOrder = {
  id: string
  data: Record<string, unknown>
}

type Constraint = {
  type: string
  field?: string
  value?: unknown
}

const store = vi.hoisted(() => {
  const orders: StoredOrder[] = []
  const listeners: Array<{
    constraints: Constraint[]
    onNext: (snapshot: { docs: Array<{ id: string; data: () => Record<string, unknown> }> }) => void
  }> = []
  const writes: Array<{ id: string; data: Record<string, unknown> }> = []

  function matching(constraints: Constraint[]) {
    return orders.filter((order) =>
      constraints.every((constraint) => {
        if (constraint.type !== 'where' || !constraint.field) {
          return true
        }

        return order.data[constraint.field] === constraint.value
      }),
    )
  }

  function snapshotFor(constraints: Constraint[]) {
    return {
      docs: matching(constraints).map((order) => ({
        id: order.id,
        data: () => order.data,
      })),
    }
  }

  function emit() {
    for (const listener of [...listeners]) {
      listener.onNext(snapshotFor(listener.constraints))
    }
  }

  return {
    orders,
    listeners,
    writes,
    emit,
    updateDoc: vi.fn(async (ref: { id: string }, data: Record<string, unknown>) => {
      writes.push({ id: ref.id, data })
      const order = orders.find((item) => item.id === ref.id)
      if (order) {
        Object.assign(order.data, data)
      }
      emit()
    }),
  }
})

vi.mock('../../auth/hooks/useAuth', () => ({
  useAuth: () => ({
    user: ada,
    loading: false,
    configError: null,
    profileError: null,
    register: vi.fn(),
    login: vi.fn(),
    loginWithGoogle: vi.fn(),
    logout: vi.fn(),
  }),
}))

vi.mock('firebase/firestore', () => ({
  addDoc: vi.fn(),
  collection: (_db: unknown, name: string) => ({ kind: 'collection', name }),
  doc: (_db: unknown, name: string, id: string) => ({ kind: 'doc', name, id }),
  query: (_ref: unknown, ...constraints: Constraint[]) => ({ kind: 'query', constraints }),
  where: (field: string, _op: string, value: unknown) => ({ type: 'where', field, value }),
  updateDoc: (ref: { id: string }, data: Record<string, unknown>) => store.updateDoc(ref, data),
  deleteDoc: vi.fn(async () => undefined),
  onSnapshot: (
    target: { constraints?: Constraint[] },
    onNext: (snapshot: { docs: Array<{ id: string; data: () => Record<string, unknown> }> }) => void,
  ) => {
    const listener = { constraints: target.constraints ?? [], onNext }
    store.listeners.push(listener)
    onNext({
      docs: store.orders
        .filter((order) =>
          listener.constraints.every((constraint) => {
            if (constraint.type !== 'where' || !constraint.field) {
              return true
            }
            return order.data[constraint.field] === constraint.value
          }),
        )
        .map((order) => ({
          id: order.id,
          data: () => order.data,
        })),
    })
    return () => {
      const index = store.listeners.indexOf(listener)
      if (index >= 0) {
        store.listeners.splice(index, 1)
      }
    }
  },
}))

vi.mock('../../../lib/firebase', () => ({
  firebaseConfigError: null,
  getFirestoreDb: () => ({ kind: 'db' }),
  documentRef: (name: string, id: string) => ({ kind: 'doc', name, id }),
}))

describe('el estado llega al historial del cliente', () => {
  beforeEach(() => {
    store.orders.splice(0, store.orders.length)
    store.listeners.splice(0, store.listeners.length)
    store.writes.splice(0, store.writes.length)
    store.updateDoc.mockClear()
    store.orders.push(
      {
        id: 'ada-order',
        data: {
          userId: 'ada',
          items: [{ productId: 'mate-1', name: 'Mate calabaza', price: 15000, quantity: 1 }],
          total: 15000,
          status: 'pending',
          createdAt: '2026-12-08T15:00:00.000Z',
        },
      },
      {
        id: 'bea-order',
        data: {
          userId: 'bea',
          items: [],
          total: 8000,
          status: 'completed',
          createdAt: '2026-12-01T15:00:00.000Z',
        },
      },
    )
  })

  it('el admin filtra y al pasar a processing el cliente lo ve', async () => {
    render(
      <MemoryRouter>
        <AdminOrdersPage />
        <OrdersPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: /Pendiente/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Cliente ada' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Cliente bea' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Completada/ })).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Estado'), { target: { value: 'pending' } })

    expect(screen.getByRole('heading', { name: 'Cliente ada' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Cliente bea' })).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Cambiar estado de ada-order'), { target: { value: 'processing' } })

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /En preparación/ })).toBeInTheDocument()
    })

    expect(store.writes).toEqual([{ id: 'ada-order', data: { status: 'processing' } }])
    expect(screen.getByRole('status')).toHaveTextContent('No hay órdenes en ese estado.')
    expect(screen.queryByRole('heading', { name: 'Cliente ada' })).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Estado'), { target: { value: 'todas' } })

    expect(screen.getByRole('heading', { name: 'Cliente ada' })).toBeInTheDocument()
    expect(screen.getByLabelText('Cambiar estado de ada-order')).toHaveValue('processing')
    expect(screen.getByRole('link', { name: /En preparación/ })).toBeInTheDocument()
  })

  it('la función de escritura solo manda el status', async () => {
    await updateOrderStatus('ada-order', 'processing')

    expect(store.updateDoc).toHaveBeenCalledWith(
      { kind: 'doc', name: 'orders', id: 'ada-order' },
      { status: 'processing' },
    )
  })
})
