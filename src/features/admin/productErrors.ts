import { FirebaseError } from 'firebase/app'

export function toProductErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.includes('Firebase no está configurado')) {
    return error.message
  }

  if (error instanceof FirebaseError && error.code === 'permission-denied') {
    return 'No pudimos guardar el producto. Solo administración puede escribir el catálogo.'
  }

  return 'No pudimos guardar el producto.'
}

export function toProductDeleteErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.includes('Firebase no está configurado')) {
    return error.message
  }

  if (error instanceof FirebaseError && error.code === 'permission-denied') {
    return 'No pudimos eliminar el producto. Solo administración puede borrar el catálogo.'
  }

  return 'No pudimos eliminar el producto.'
}
