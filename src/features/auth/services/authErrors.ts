import { FirebaseError } from 'firebase/app'

const authErrorMessages: Record<string, string> = {
  'auth/invalid-email': 'El email no tiene un formato válido.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada.',
  'auth/user-not-found': 'No encontramos una cuenta con ese email.',
  'auth/wrong-password': 'La contraseña no es correcta.',
  'auth/invalid-credential': 'El email o la contraseña no son correctos.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese email.',
  'auth/weak-password': 'La contraseña tiene que tener al menos 6 caracteres.',
  'auth/too-many-requests': 'Demasiados intentos. Esperá un momento y volvé a probar.',
  'auth/network-request-failed': 'No pudimos conectar con el servicio de ingreso. Revisá tu conexión.',
  'auth/popup-closed-by-user': 'Se cerró la ventana de Google antes de terminar.',
  'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permití las ventanas emergentes e intentá de nuevo.',
  'auth/cancelled-popup-request': 'Se canceló el ingreso con Google. Volvé a intentarlo.',
  'auth/account-exists-with-different-credential': 'Ese email ya está registrado con otro método de ingreso.',
}

export function toAuthErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    return authErrorMessages[error.code] ?? 'No pudimos completar la acción. Probá de nuevo.'
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'No pudimos completar la acción. Probá de nuevo.'
}
