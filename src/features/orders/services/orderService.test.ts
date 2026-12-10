import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Order } from '../../../types'
import { subscribeToUserOrders } from './orderService'

type StoredOrder = {
  id: string
  data: Record<string, unknown>
}

type QueryTarget = {
  kind: 'query'
  constraints: Array<{ type: string; field?: string; value?: unknown }>
}

const onSnapshot = vi.hoisted(() => vi.fn())
const stored = vi.hoisted(() => ({
  orders: [] as StoredOrder[],
}))

vi.mock('firebase/firestore', () => ({
  collection: (_db: unknown, name: string) => ({ kind: 'collection', name }),
  doc: (_db: unknown, name: string, id: string) => ({ kind: 'doc', name, id }),
  query: (_ref: unknown, ...constraints: QueryTarget['constraints']) => ({ kind: 'query', constraints }),
  where: (field: string, _op: string, value: unknown) => ({ type: 'where', field, value }),
  onSnapshot,
}))

vi.mock('../../../lib/firebase', () => ({
  firebaseConfigError: null,
  getFirestoreDb: () => ({ kind: 'db' }),
  documentRef: (name: string, id: string) => ({ kind: 'doc', name, id }),
}))

const adaOlder: StoredOrder = {
  id: 'ada-older',
  data: {
    userId: 'ada',
    items: [{ productId: 'mate-1', name: 'Mate calabaza', price: 15000, quantity: 1 }],
    total: 15000,
    status: 'pending',
    createdAt: '2026-12-01T15:00:00.000Z',
  },
}

const adaNewer: StoredOrder = {
  id: 'ada-newer',
  data: {
    userId: 'ada',
    items: [],
    total: 8000,
    status: 'completed',
    createdAt: '2026-12-08T15:00:00.000Z',
  },
}

const beaOrder: StoredOrder = {
  id: 'bea-order',
  data: {
    userId: 'bea',
    items: [],
    total: 999,
    status: 'pending',
    createdAt: '2026-12-09T15:00:00.000Z',
  },
}

function emit(target: QueryTarget, onNext: (snapshot: unknown) => void) {
  const userId = target.constraints.find((constraint) => constraint.type === 'where')?.value
  const visible = stored.orders.filter((order) => order.data.userId === userId)
  onNext({
    docs: visible.map((order) => ({
      id: order.id,
      data: () => order.data,
    })),
  })
}

describe('subscribeToUserOrders', () => {
  beforeEach(() => {
    stored.orders = [adaOlder, beaOrder, adaNewer]
    onSnapshot.mockReset()
    onSnapshot.mockImplementation((target: QueryTarget, onNext: (snapshot: unknown) => void) => {
      emit(target, onNext)
      return vi.fn()
    })
  })

  it('pide solo las órdenes de ese uid y las deja de la más nueva a la más vieja', () => {
    let received: Order[] = []

    subscribeToUserOrders('ada', (orders) => {
      received = orders
    }, () => {})

    const target = onSnapshot.mock.calls[0][0] as QueryTarget
    expect(target.constraints).toEqual([{ type: 'where', field: 'userId', value: 'ada' }])
    expect(target.constraints.some((constraint) => constraint.type === 'orderBy')).toBe(false)
    expect(received.map((order) => order.id)).toEqual(['ada-newer', 'ada-older'])
    expect(received.some((order) => order.userId === 'bea')).toBe(false)
  })

  it('la consulta de otra persona no trae las órdenes de la anterior', () => {
    let received: Order[] = []

    subscribeToUserOrders('bea', (orders) => {
      received = orders
    }, () => {})

    const target = onSnapshot.mock.calls[0][0] as QueryTarget
    expect(target.constraints).toEqual([{ type: 'where', field: 'userId', value: 'bea' }])
    expect(received.map((order) => order.id)).toEqual(['bea-order'])
  })
})
