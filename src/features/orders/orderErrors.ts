export function toOrderErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.includes('Firebase no está configurado')) {
    return error.message
  }

  return 'No pudimos registrar el pedido. El carrito sigue igual.'
}
