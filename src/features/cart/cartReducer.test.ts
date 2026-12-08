import { describe, expect, it } from 'vitest'
import type { Cart, CartItem } from '../../types'
import { cartReducer, cartTotal } from './cartReducer'

const empty: Cart = { items: [], notice: null }

const mate: CartItem = {
  productId: 'mate-1',
  name: 'Mate calabaza',
  price: 15000,
  quantity: 1,
  stock: 10,
}

const bombilla: CartItem = {
  productId: 'bombilla-1',
  name: 'Bombilla de acero',
  price: 8000,
  quantity: 1,
  stock: 10,
}

describe('cartReducer', () => {
  it('agrega un producto nuevo', () => {
    const next = cartReducer(empty, { type: 'add', item: mate })

    expect(next.items).toEqual([mate])
    expect(empty.items).toEqual([])
  })

  it('suma la cantidad si el producto ya está', () => {
    const initial = cartReducer(empty, { type: 'add', item: mate })
    const before = structuredClone(initial)

    const next = cartReducer(initial, { type: 'add', item: { ...mate, quantity: 2 } })

    expect(initial).toEqual(before)
    expect(next.items).toEqual([{ ...mate, quantity: 3 }])
    expect(next.items[0]).not.toBe(initial.items[0])
  })

  it('reemplaza la cantidad', () => {
    const initial = cartReducer(empty, { type: 'add', item: { ...mate, quantity: 2 } })
    const before = structuredClone(initial)

    const next = cartReducer(initial, { type: 'setQuantity', productId: mate.productId, quantity: 5 })

    expect(initial).toEqual(before)
    expect(next.items).toEqual([{ ...mate, quantity: 5 }])
  })

  it('elimina el ítem cuando la cantidad queda en cero', () => {
    const initial = cartReducer(empty, { type: 'add', item: mate })

    const atZero = cartReducer(initial, { type: 'setQuantity', productId: mate.productId, quantity: 0 })
    const belowZero = cartReducer(initial, { type: 'setQuantity', productId: mate.productId, quantity: -1 })

    expect(atZero.items).toEqual([])
    expect(belowZero.items).toEqual([])
    expect(initial.items).toEqual([mate])
  })

  it('quita un producto y deja el resto', () => {
    const withMate = cartReducer(empty, { type: 'add', item: mate })
    const initial = cartReducer(withMate, { type: 'add', item: bombilla })
    const before = structuredClone(initial)

    const next = cartReducer(initial, { type: 'remove', productId: mate.productId })

    expect(initial).toEqual(before)
    expect(next.items).toEqual([bombilla])
  })

  it('vacía el carrito', () => {
    const initial = cartReducer(empty, { type: 'add', item: mate })
    const before = structuredClone(initial)

    const next = cartReducer(initial, { type: 'clear' })

    expect(initial).toEqual(before)
    expect(next.items).toEqual([])
  })

  it('no deja pasar una cantidad mayor al stock', () => {
    const initial = cartReducer(empty, { type: 'add', item: { ...mate, stock: 2 } })
    const before = structuredClone(initial)

    const added = cartReducer(initial, { type: 'add', item: { ...mate, quantity: 2, stock: 2 } })
    const updated = cartReducer(initial, { type: 'setQuantity', productId: mate.productId, quantity: 5 })

    expect(initial).toEqual(before)
    expect(added.items).toEqual([{ ...mate, stock: 2 }])
    expect(added.notice).toBe('Solo hay 2 unidades de Mate calabaza.')
    expect(updated.items).toEqual([{ ...mate, stock: 2 }])
    expect(updated.notice).toBe('Solo hay 2 unidades de Mate calabaza.')
  })
})

describe('cartTotal', () => {
  it('suma más de un ítem', () => {
    const withMate = cartReducer(empty, { type: 'add', item: { ...mate, quantity: 2 } })
    const cart = cartReducer(withMate, { type: 'add', item: bombilla })

    expect(cartTotal(cart)).toBe(38000)
  })

  it('redondea a dos decimales el caso 0,1 por 3 más 0,2', () => {
    const cart: Cart = {
      items: [
        { productId: 'a', name: 'A', price: 0.1, quantity: 3, stock: 5 },
        { productId: 'b', name: 'B', price: 0.2, quantity: 1, stock: 5 },
      ],
      notice: null,
    }

    expect(cartTotal(cart)).toBe(0.5)
  })
})
