import { FirebaseError } from 'firebase/app'
import { describe, expect, it } from 'vitest'
import { toAuthErrorMessage } from './authErrors'

describe('toAuthErrorMessage', () => {
  it('traduce un código de Firebase a una frase', () => {
    const error = new FirebaseError('auth/email-already-in-use', 'The email address is already in use')

    expect(toAuthErrorMessage(error)).toBe('Ya existe una cuenta con ese email.')
  })

  it('no muestra el texto crudo cuando el código no está mapeado', () => {
    const error = new FirebaseError('auth/internal-error', 'internal raw message')

    expect(toAuthErrorMessage(error)).toBe('No pudimos completar la acción. Probá de nuevo.')
  })
})
