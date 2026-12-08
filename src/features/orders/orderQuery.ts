import { where, type QueryConstraint } from 'firebase/firestore'
import type { Order } from '../../types'

export const ORDERS_DATE_INDEX_NOTE =
  'Índice compuesto para ordenar en el servidor: colección orders, userId Ascending, createdAt Descending. where junto con orderBy lo pide antes de devolver datos. Hasta crearlo, la consulta solo filtra por userId y el orden es en el cliente.'

export function userOrdersQueryConstraints(userId: string): QueryConstraint[] {
  return [where('userId', '==', userId)]
}

export function ordersByDate(orders: Order[]): Order[] {
  return [...orders].sort((left, right) => right.createdAt.localeCompare(left.createdAt))
}
