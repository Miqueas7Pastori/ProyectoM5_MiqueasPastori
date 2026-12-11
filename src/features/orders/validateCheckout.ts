export type CheckoutFieldErrors = {
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  province?: string
  city?: string
  postalCode?: string
  address?: string
  cardNumber?: string
  cardExpiry?: string
  cardCvc?: string
  cardName?: string
}

export type CheckoutInput = {
  firstName: string
  lastName: string
  email: string
  phone: string
  province: string
  city: string
  postalCode: string
  address: string
  cardNumber: string
  cardExpiry: string
  cardCvc: string
  cardName: string
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function digits(value: string): string {
  return value.replace(/\D/g, '')
}

function requireText(value: string, empty: string, min: number, short: string): string | undefined {
  const text = value.trim()
  if (!text) {
    return empty
  }

  if (text.length < min) {
    return short
  }

  return undefined
}

function expiryError(value: string, now = new Date()): string | undefined {
  const match = value.trim().match(/^(\d{2})\s*\/\s*(\d{2}|\d{4})$/)
  if (!match) {
    return 'Usá el formato MM/AA.'
  }

  const month = Number(match[1])
  const year = match[2].length === 2 ? 2000 + Number(match[2]) : Number(match[2])
  if (month < 1 || month > 12) {
    return 'El mes de vencimiento no es válido.'
  }

  const current = now.getFullYear() * 12 + now.getMonth()
  const expiry = year * 12 + (month - 1)
  if (expiry < current) {
    return 'La tarjeta está vencida.'
  }

  return undefined
}

export function validateCheckout(input: CheckoutInput, now = new Date()): CheckoutFieldErrors {
  const errors: CheckoutFieldErrors = {}
  const cardDigits = digits(input.cardNumber)
  const cvcDigits = digits(input.cardCvc)
  const postal = input.postalCode.replace(/\s/g, '')

  errors.firstName = requireText(input.firstName, 'Ingresá los nombres.', 2, 'Los nombres tienen que tener al menos 2 caracteres.')
  errors.lastName = requireText(input.lastName, 'Ingresá los apellidos.', 2, 'Los apellidos tienen que tener al menos 2 caracteres.')

  const email = input.email.trim()
  if (!email) {
    errors.email = 'Ingresá el email.'
  } else if (!emailPattern.test(email)) {
    errors.email = 'El email no tiene un formato válido.'
  }

  const phoneDigits = digits(input.phone)
  if (!input.phone.trim()) {
    errors.phone = 'Ingresá el teléfono.'
  } else if (phoneDigits.length < 8 || phoneDigits.length > 15) {
    errors.phone = 'El teléfono tiene que tener entre 8 y 15 números.'
  }

  errors.province = requireText(input.province, 'Ingresá la provincia.', 2, 'La provincia tiene que tener al menos 2 caracteres.')
  errors.city = requireText(input.city, 'Ingresá la ciudad.', 2, 'La ciudad tiene que tener al menos 2 caracteres.')

  if (!postal) {
    errors.postalCode = 'Ingresá el código postal.'
  } else if (!/^[A-Za-z0-9]{4,8}$/.test(postal)) {
    errors.postalCode = 'El código postal tiene que tener entre 4 y 8 caracteres.'
  }

  errors.address = requireText(input.address, 'Ingresá la dirección.', 5, 'La dirección tiene que tener al menos 5 caracteres.')

  if (!cardDigits) {
    errors.cardNumber = 'Ingresá el número de tarjeta.'
  } else if (cardDigits.length < 13 || cardDigits.length > 19) {
    errors.cardNumber = 'El número de tarjeta tiene que tener entre 13 y 19 dígitos.'
  }

  errors.cardExpiry = expiryError(input.cardExpiry, now)

  if (!cvcDigits) {
    errors.cardCvc = 'Ingresá el código de seguridad.'
  } else if (cvcDigits.length < 3 || cvcDigits.length > 4) {
    errors.cardCvc = 'El código de seguridad tiene 3 o 4 dígitos.'
  }

  errors.cardName = requireText(
    input.cardName,
    'Ingresá el nombre de la tarjeta.',
    2,
    'El nombre de la tarjeta tiene que tener al menos 2 caracteres.',
  )

  return Object.fromEntries(Object.entries(errors).filter((entry) => entry[1])) as CheckoutFieldErrors
}

export function hasCheckoutErrors(errors: CheckoutFieldErrors): boolean {
  return Object.values(errors).some(Boolean)
}
