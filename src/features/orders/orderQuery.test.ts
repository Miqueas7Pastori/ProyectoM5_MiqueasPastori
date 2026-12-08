import { describe, expect, it } from 'vitest'
import type { Order } from '../../types'
import { adminOrdersQueryConstraints, ordersByDate, userOrdersQueryConstraints } from './orderQuery'

const older: Order = {
  id: 'older',
  userId: 'ada',
  items: [],
  total: 15000,
  status: 'pending',
  createdAt: '2026-12-01T15:00:00.000Z',
}

const newer: Order = {
  id: 'newer',
  userId: 'ada',
  items: [],
  total: 8000,
  status: 'completed',
  createdAt: '2026-12-08T15:00:00.000Z',
}

describe('userOrdersQueryConstraints', () => {
  it('filtra por userId y no pide orderBy', () => {
    const kinds = userOrdersQueryConstraints('ada').map((constraint) => constraint.type)

    expect(kinds).toEqual(['where'])
    expect(kinds).not.toContain('orderBy')
  })
})

describe('adminOrdersQueryConstraints', () => {
  it('en todas no filtra y en un estado filtra sin orderBy', () => {
    expect(adminOrdersQueryConstraints('todas')).toEqual([])

    const kinds = adminOrdersQueryConstraints('processing').map((constraint) => constraint.type)
    expect(kinds).toEqual(['where'])
    expect(kinds).not.toContain('orderBy')
  })
})

describe('ordersByDate', () => {
  it('deja la compra más nueva primero sin cambiar la lista original', () => {
    const original = [older, newer]

    expect(ordersByDate(original).map((order) => order.id)).toEqual(['newer', 'older'])
    expect(original.map((order) => order.id)).toEqual(['older', 'newer'])
  })
})
