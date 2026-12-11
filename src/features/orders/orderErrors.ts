import { FirebaseError } from 'firebase/app'

export function toOrderErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.includes('Firebase no está configurado')) {
    return error.message
  }

  return 'No pudimos registrar el pedido. El carrito sigue igual.'
}

export function toOrderStatusErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.includes('Firebase no está configurado')) {
    return error.message
  }

  if (error instanceof FirebaseError && error.code === 'permission-denied') {
    return 'No pudimos cambiar el estado. Solo administración puede actualizar el status.'
  }

  return 'No pudimos cambiar el estado.'
}

export function toOrderDeleteErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.includes('Firebase no está configurado')) {
    return error.message
  }

  if (error instanceof FirebaseError && error.code === 'permission-denied') {
    return 'No pudimos eliminar la orden. Solo administración puede borrarla.'
  }

  return 'No pudimos eliminar la orden.'
}
