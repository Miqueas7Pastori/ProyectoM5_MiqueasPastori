import { describe, expect, it } from 'vitest'
import type { Order } from '../../types'
import { summarizeSales } from './salesMetrics'

function order(partial: Partial<Order> & Pick<Order, 'id' | 'total' | 'status'>): Order {
  return {
    userId: 'ada',
    items: [],
    createdAt: '2026-12-02T15:00:00.000Z',
    ...partial,
  }
}

describe('summarizeSales', () => {
  it('deja las canceladas fuera de ingresos, ticket y productos', () => {
    const summary = summarizeSales([
      order({
        id: 'ok',
        total: 15000,
        status: 'completed',
        items: [{ productId: 'mate', name: 'Mate', price: 15000, quantity: 1 }],
      }),
      order({
        id: 'no',
        total: 8000,
        status: 'cancelled',
        items: [{ productId: 'bombilla', name: 'Bombilla', price: 8000, quantity: 4 }],
      }),
    ])

    expect(summary.revenue).toBe(15000)
    expect(summary.orderCount).toBe(1)
    expect(summary.averageTicket).toBe(15000)
    expect(summary.cancelledCount).toBe(1)
    expect(summary.topProducts.map((product) => product.name)).toEqual(['Mate'])
    expect(summary.byStatus.find((row) => row.status === 'cancelled')?.count).toBe(1)
  })

  it('suma el mismo producto de varios pedidos y se queda con los cinco primeros', () => {
    const items = ['Mate', 'Bombilla', 'Yerba', 'Termo', 'Bolso', 'Pava'].map((name, index) => ({
      productId: name,
      name,
      price: 1000,
      quantity: index + 1,
    }))
    const summary = summarizeSales([
      order({
        id: 'a',
        total: 21000,
        status: 'pending',
        createdAt: '2026-12-03T12:00:00.000Z',
        items,
      }),
      order({
        id: 'b',
        total: 2000,
        status: 'processing',
        createdAt: '2026-12-01T12:00:00.000Z',
        items: [{ productId: 'Mate', name: 'Mate', price: 1000, quantity: 2 }],
      }),
    ])

    expect(summary.topProducts).toHaveLength(5)
    expect(summary.topProducts[0]).toMatchObject({ name: 'Pava', quantity: 6, revenue: 6000 })
    expect(summary.topProducts.find((product) => product.name === 'Mate')).toMatchObject({
      quantity: 3,
      revenue: 3000,
    })
    expect(summary.topProducts.map((product) => product.name)).not.toContain('Bombilla')
    expect(summary.byDay.map((day) => day.date)).toEqual(['2026-12-01', '2026-12-03'])
    expect(summary.byDay[0]?.label).toBe('01/12')
  })

  it('devuelve ceros cuando no hay pedidos', () => {
    const summary = summarizeSales([])

    expect(summary.revenue).toBe(0)
    expect(summary.orderCount).toBe(0)
    expect(summary.averageTicket).toBe(0)
    expect(summary.byDay).toEqual([])
    expect(summary.topProducts).toEqual([])
    expect(summary.byStatus).toHaveLength(4)
  })
})
