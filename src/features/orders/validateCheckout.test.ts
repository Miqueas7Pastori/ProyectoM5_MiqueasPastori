import { describe, expect, it } from 'vitest'
import { hasCheckoutErrors, validateCheckout } from './validateCheckout'

describe('validateCheckout', () => {
  it('pide el nombre y un contacto', () => {
    const errors = validateCheckout({ recipientName: ' ', contact: '' })

    expect(errors.recipientName).toBe('Ingresá el nombre de quien recibe.')
    expect(errors.contact).toBe('Ingresá un email o un teléfono.')
    expect(hasCheckoutErrors(errors)).toBe(true)
  })

  it('rechaza un nombre de una letra y un contacto que no es email ni teléfono', () => {
    const errors = validateCheckout({ recipientName: 'A', contact: 'hola' })

    expect(errors.recipientName).toBe('El nombre tiene que tener al menos 2 caracteres.')
    expect(errors.contact).toBe('El contacto tiene que ser un email o un teléfono.')
  })

  it('acepta un email', () => {
    expect(validateCheckout({ recipientName: 'Ada', contact: 'ada@patagonix.test' })).toEqual({})
  })

  it('acepta un teléfono con espacios', () => {
    expect(validateCheckout({ recipientName: '  Ada  ', contact: '11 5555 4444' })).toEqual({})
  })
})
