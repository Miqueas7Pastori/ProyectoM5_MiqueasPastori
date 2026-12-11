import { describe, expect, it } from 'vitest'
import { hasCheckoutErrors, validateCheckout, type CheckoutInput } from './validateCheckout'

const now = new Date('2026-12-10T12:00:00.000Z')

function validInput(overrides: Partial<CheckoutInput> = {}): CheckoutInput {
  return {
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@patagonix.test',
    phone: '11 5555 4444',
    province: 'Neuquén',
    city: 'San Martín de los Andes',
    postalCode: '8370',
    address: 'Ruta 234 100',
    cardNumber: '4242 4242 4242 4242',
    cardExpiry: '12/30',
    cardCvc: '123',
    cardName: 'Ada Lovelace',
    ...overrides,
  }
}

describe('validateCheckout', () => {
  it('pide los datos de envío y de la tarjeta', () => {
    const errors = validateCheckout(validInput({
      firstName: ' ',
      lastName: '',
      email: '',
      phone: '',
      province: '',
      city: '',
      postalCode: '',
      address: '',
      cardNumber: '',
      cardExpiry: '',
      cardCvc: '',
      cardName: '',
    }), now)

    expect(errors.firstName).toBe('Ingresá los nombres.')
    expect(errors.lastName).toBe('Ingresá los apellidos.')
    expect(errors.email).toBe('Ingresá el email.')
    expect(errors.phone).toBe('Ingresá el teléfono.')
    expect(errors.province).toBe('Ingresá la provincia.')
    expect(errors.city).toBe('Ingresá la ciudad.')
    expect(errors.postalCode).toBe('Ingresá el código postal.')
    expect(errors.address).toBe('Ingresá la dirección.')
    expect(errors.cardNumber).toBe('Ingresá el número de tarjeta.')
    expect(errors.cardExpiry).toBe('Usá el formato MM/AA.')
    expect(errors.cardCvc).toBe('Ingresá el código de seguridad.')
    expect(errors.cardName).toBe('Ingresá el nombre de la tarjeta.')
    expect(hasCheckoutErrors(errors)).toBe(true)
  })

  it('rechaza email, teléfono, tarjeta vencida y código cortos', () => {
    const errors = validateCheckout(validInput({
      email: 'hola',
      phone: '123',
      cardExpiry: '11/26',
      cardCvc: '12',
    }), now)

    expect(errors.email).toBe('El email no tiene un formato válido.')
    expect(errors.phone).toBe('El teléfono tiene que tener entre 8 y 15 números.')
    expect(errors.cardExpiry).toBe('La tarjeta está vencida.')
    expect(errors.cardCvc).toBe('El código de seguridad tiene 3 o 4 dígitos.')
  })

  it('acepta un formulario completo', () => {
    expect(validateCheckout(validInput(), now)).toEqual({})
  })
})
