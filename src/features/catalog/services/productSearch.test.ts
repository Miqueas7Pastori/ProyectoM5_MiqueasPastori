import { describe, expect, it } from 'vitest'
import type { Product } from '../../../types'
import { productsMatchingName } from './productSearch'

const mate: Product = {
  id: 'mate-1',
  name: 'Mate calabaza',
  description: 'Mate de calabaza',
  price: 15000,
  category: 'Mates',
  imageUrl: '',
  stock: 4,
  createdAt: '2026-12-07T00:00:00.000Z',
  updatedAt: '2026-12-07T00:00:00.000Z',
}

const bombilla: Product = {
  id: 'bombilla-1',
  name: 'Bombilla de acero',
  description: 'Bombilla',
  price: 8000,
  category: 'Mates',
  imageUrl: '',
  stock: 2,
  createdAt: '2026-12-07T00:00:00.000Z',
  updatedAt: '2026-12-07T00:00:00.000Z',
}

describe('productsMatchingName', () => {
  it('devuelve la página cargada cuando no hay texto', () => {
    expect(productsMatchingName([mate, bombilla], '   ')).toEqual([mate, bombilla])
  })

  it('matchea el nombre sin importar mayúsculas', () => {
    expect(productsMatchingName([mate, bombilla], 'CALAB')).toEqual([mate])
  })
})
