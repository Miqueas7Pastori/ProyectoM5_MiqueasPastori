import { describe, expect, it } from 'vitest'
import { mergeSavedProducts, rememberProduct, toggleSavedProduct, type SavedProduct } from './savedProducts'

function item(productId: string, name = productId): SavedProduct {
  return { productId, name, price: 1000, imageUrl: '', category: 'Mates', stock: 2 }
}

describe('listas guardadas', () => {
  it('pone el visto al frente y no lo repite', () => {
    const recent = rememberProduct([item('a'), item('b')], item('b', 'Bombilla'), 8)

    expect(recent.map((entry) => entry.productId)).toEqual(['b', 'a'])
    expect(recent[0]?.name).toBe('Bombilla')
  })

  it('corta los vistos en el límite', () => {
    const recent = rememberProduct([item('a'), item('b')], item('c'), 2)

    expect(recent.map((entry) => entry.productId)).toEqual(['c', 'a'])
  })

  it('agrega y quita un favorito', () => {
    const added = toggleSavedProduct([item('a')], item('b'))
    const removed = toggleSavedProduct(added, item('b'))

    expect(added.map((entry) => entry.productId)).toEqual(['b', 'a'])
    expect(removed.map((entry) => entry.productId)).toEqual(['a'])
  })

  it('al entrar junta la lista del invitado delante de la de la cuenta', () => {
    const merged = mergeSavedProducts([item('guest')], [item('cloud'), item('guest')], 8)

    expect(merged.map((entry) => entry.productId)).toEqual(['guest', 'cloud'])
  })
})
