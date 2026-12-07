export type AuthFormMode = 'login' | 'register'

export type AuthFieldErrors = {
  email?: string
  password?: string
  confirmPassword?: string
}

type AuthFormInput = {
  mode: AuthFormMode
  email: string
  password: string
  confirmPassword?: string
}

export function validateAuthForm(input: AuthFormInput): AuthFieldErrors {
  const errors: AuthFieldErrors = {}
  const email = input.email.trim()

  if (!email) {
    errors.email = 'Ingresá un email.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'El email no tiene un formato válido.'
  }

  if (!input.password) {
    errors.password = 'Ingresá una contraseña.'
  } else if (input.password.length < 6) {
    errors.password = 'La contraseña tiene que tener al menos 6 caracteres.'
  }

  if (input.mode === 'register') {
    if (!input.confirmPassword) {
      errors.confirmPassword = 'Repetí la contraseña.'
    } else if (input.confirmPassword !== input.password) {
      errors.confirmPassword = 'Las contraseñas no coinciden.'
    }
  }

  return errors
}

export function hasAuthFieldErrors(errors: AuthFieldErrors): boolean {
  return Boolean(errors.email || errors.password || errors.confirmPassword)
}
