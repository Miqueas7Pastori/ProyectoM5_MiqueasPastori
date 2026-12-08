const pesos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
})

export function formatPrice(price: number): string {
  return pesos.format(price)
}
