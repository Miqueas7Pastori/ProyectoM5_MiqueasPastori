import type { OrderStatus } from '../../types'

export const orderStatusOptions: OrderStatus[] = ['pending', 'processing', 'completed', 'cancelled']

const labels: Record<OrderStatus, string> = {
  pending: 'Pendiente',
  processing: 'En preparación',
  completed: 'Completada',
  cancelled: 'Cancelada',
}

export function orderStatusLabel(status: OrderStatus): string {
  return labels[status]
}
