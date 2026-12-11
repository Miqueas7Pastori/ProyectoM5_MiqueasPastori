import { describe, expect, it } from 'vitest'
import { buildOrder, toFirestoreOrder } from './buildOrder'

describe('buildOrder', () => {
  it('copia nombre y precio del carrito, sin el stock, y deja la orden pendiente', () => {
    const order = buildOrder({
      userId: 'ada',
      items: [
        {
          productId: 'mate-1',
          name: 'Mate calabaza',
          price: 15000,
          quantity: 2,
          stock: 4,
        },
      ],
      total: 30000,
      createdAt: '2026-12-08T15:00:00.000Z',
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
    })

    expect(order).toEqual({
      userId: 'ada',
      items: [{ productId: 'mate-1', name: 'Mate calabaza', price: 15000, quantity: 2 }],
      total: 30000,
      status: 'pending',
      createdAt: '2026-12-08T15:00:00.000Z',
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
    })
    expect(order).not.toHaveProperty('cardNumber')
  })

  it('guarda el envío dentro del primer producto y deja la tarjeta afuera', () => {
    const stored = toFirestoreOrder(buildOrder({
      userId: 'ada',
      items: [
        { productId: 'mate-1', name: 'Mate calabaza', price: 15000, quantity: 2, stock: 4 },
        { productId: 'teclado-1', name: 'Teclado', price: 8000, quantity: 1, stock: 3 },
      ],
      total: 38000,
      createdAt: '2026-12-08T15:00:00.000Z',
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
    }))

    expect(stored).not.toHaveProperty('buyer')
    expect(stored.items[0]).toMatchObject({
      productId: 'mate-1',
      buyer: { firstName: 'Ada', address: 'Ruta 234 100' },
    })
    expect(stored.items[1]).not.toHaveProperty('buyer')
    expect(JSON.stringify(stored)).not.toContain('cardNumber')
  })
})
