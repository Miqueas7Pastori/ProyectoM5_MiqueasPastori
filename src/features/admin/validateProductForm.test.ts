import { describe, expect, it } from 'vitest'
import { hasProductFormErrors, toProductDraft, validateProductForm } from './validateProductForm'

const valid = {
  name: ' Mate calabaza ',
  description: ' Curado ',
  price: '15000,50',
  category: ' Mates ',
  stock: '4',
}

describe('validateProductForm', () => {
  it('pide nombre, un precio mayor a cero y un stock entero', () => {
    const errors = validateProductForm({
      name: ' ',
      description: '',
      price: '0',
      category: '',
      stock: '1.5',
    })

    expect(errors.name).toBe('Ingresá el nombre.')
    expect(errors.price).toBe('El precio tiene que ser mayor a cero.')
    expect(errors.stock).toBe('El stock tiene que ser un entero mayor o igual a cero.')
    expect(hasProductFormErrors(errors)).toBe(true)
  })

  it('acepta stock cero y un precio con coma', () => {
    expect(validateProductForm({ ...valid, stock: '0' })).toEqual({})
    expect(toProductDraft(valid)).toEqual({
      name: 'Mate calabaza',
      description: 'Curado',
      price: 15000.5,
      category: 'Mates',
      stock: 4,
    })
  })
})
