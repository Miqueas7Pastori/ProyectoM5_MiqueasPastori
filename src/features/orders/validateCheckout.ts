export type CheckoutFieldErrors = {
  recipientName?: string
  contact?: string
}

export type CheckoutInput = {
  recipientName: string
  contact: string
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isEmail(value: string): boolean {
  return emailPattern.test(value)
}

function isPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '')
  return digits.length >= 8 && digits.length <= 15
}

export function validateCheckout(input: CheckoutInput): CheckoutFieldErrors {
  const errors: CheckoutFieldErrors = {}
  const recipientName = input.recipientName.trim()
  const contact = input.contact.trim()

  if (!recipientName) {
    errors.recipientName = 'Ingresá el nombre de quien recibe.'
  } else if (recipientName.length < 2) {
    errors.recipientName = 'El nombre tiene que tener al menos 2 caracteres.'
  }

  if (!contact) {
    errors.contact = 'Ingresá un email o un teléfono.'
  } else if (!isEmail(contact) && !isPhone(contact)) {
    errors.contact = 'El contacto tiene que ser un email o un teléfono.'
  }

  return errors
}

export function hasCheckoutErrors(errors: CheckoutFieldErrors): boolean {
  return Boolean(errors.recipientName || errors.contact)
}
