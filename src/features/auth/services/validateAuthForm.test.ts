import { describe, expect, it } from 'vitest'
import { validateAuthForm } from './validateAuthForm'

describe('validateAuthForm', () => {
  it('pide email y contraseña cuando el ingreso está vacío', () => {
    expect(validateAuthForm({ mode: 'login', email: '  ', password: '' })).toEqual({
      email: 'Ingresá un email.',
      password: 'Ingresá una contraseña.',
    })
  })

  it('rechaza una contraseña corta y una repetición distinta', () => {
    expect(
      validateAuthForm({
        mode: 'register',
        email: 'ada@patagonix.test',
        password: '123',
        confirmPassword: '1234',
      }),
    ).toMatchObject({
      password: 'La contraseña tiene que tener al menos 6 caracteres.',
      confirmPassword: 'Las contraseñas no coinciden.',
    })
  })
})
