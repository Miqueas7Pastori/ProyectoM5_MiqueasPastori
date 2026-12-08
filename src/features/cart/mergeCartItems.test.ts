import { describe, expect, it } from 'vitest'
import type { CartItem } from '../../types'
import { mergeCartItems } from './mergeCartItems'

function item(partial: Pick<CartItem, 'productId' | 'name' | 'quantity' | 'stock'> & { price?: number }): CartItem {
  return {
    ...partial,
    price: partial.price ?? 1000,
  }
}

describe('mergeCartItems', () => {
  it('suma cantidades del mismo producto sin perder las unidades', () => {
    const guest = [item({ productId: 'mate', name: 'Mate invitado', quantity: 2, stock: 10, price: 100 })]
    const user = [item({ productId: 'mate', name: 'Mate de Ada', quantity: 1, stock: 10, price: 15000 })]

    expect(mergeCartItems(guest, user)).toEqual([
      item({ productId: 'mate', name: 'Mate de Ada', quantity: 3, stock: 10, price: 15000 }),
    ])
  })

  it('conserva los productos que solo están en uno de los dos carritos', () => {
    const guest = [item({ productId: 'bombilla', name: 'Bombilla', quantity: 1, stock: 5 })]
    const user = [item({ productId: 'yerba', name: 'Yerba', quantity: 2, stock: 5 })]

    expect(mergeCartItems(guest, user)).toEqual([
      item({ productId: 'yerba', name: 'Yerba', quantity: 2, stock: 5 }),
      item({ productId: 'bombilla', name: 'Bombilla', quantity: 1, stock: 5 }),
    ])
  })

  it('no deja que la suma pase el stock del carrito del usuario', () => {
    const guest = [item({ productId: 'mate', name: 'Mate invitado', quantity: 3, stock: 10 })]
    const user = [item({ productId: 'mate', name: 'Mate de Ada', quantity: 3, stock: 4 })]

    expect(mergeCartItems(guest, user)).toEqual([
      item({ productId: 'mate', name: 'Mate de Ada', quantity: 4, stock: 4 }),
    ])
  })
})
