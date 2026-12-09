import type { Order, OrderStatus } from '../../types'
import { orderStatusLabel, orderStatusOptions } from '../orders/orderStatusLabel'

export type StatusMetric = {
  status: OrderStatus
  label: string
  count: number
  total: number
}

export type DayMetric = {
  date: string
  label: string
  total: number
  count: number
}

export type ProductMetric = {
  productId: string
  name: string
  quantity: number
  revenue: number
}

export type SalesSummary = {
  revenue: number
  orderCount: number
  averageTicket: number
  cancelledCount: number
  byStatus: StatusMetric[]
  byDay: DayMetric[]
  topProducts: ProductMetric[]
}

const TOP_PRODUCT_LIMIT = 5

export function countsAsSale(status: OrderStatus): boolean {
  return status !== 'cancelled'
}

function dayKey(iso: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!match) {
    return null
  }

  return `${match[1]}-${match[2]}-${match[3]}`
}

function dayLabel(key: string): string {
  return `${key.slice(8, 10)}/${key.slice(5, 7)}`
}

export function summarizeSales(orders: Order[]): SalesSummary {
  const byStatus = new Map<OrderStatus, StatusMetric>(
    orderStatusOptions.map((status) => [
      status,
      { status, label: orderStatusLabel(status), count: 0, total: 0 },
    ]),
  )
  const days = new Map<string, DayMetric>()
  const products = new Map<string, ProductMetric>()
  let revenue = 0
  let orderCount = 0
  let cancelledCount = 0

  for (const order of orders) {
    const statusRow = byStatus.get(order.status)
    if (statusRow) {
      statusRow.count += 1
      statusRow.total += order.total
    }

    if (!countsAsSale(order.status)) {
      cancelledCount += 1
      continue
    }

    revenue += order.total
    orderCount += 1

    const key = dayKey(order.createdAt)
    if (key) {
      const current = days.get(key) ?? { date: key, label: dayLabel(key), total: 0, count: 0 }
      current.total += order.total
      current.count += 1
      days.set(key, current)
    }

    for (const item of order.items) {
      const id = item.productId || item.name
      const current = products.get(id) ?? { productId: id, name: item.name, quantity: 0, revenue: 0 }
      current.quantity += item.quantity
      current.revenue += item.price * item.quantity
      if (item.name) {
        current.name = item.name
      }
      products.set(id, current)
    }
  }

  const topProducts = [...products.values()]
    .sort(
      (left, right) =>
        right.quantity - left.quantity ||
        right.revenue - left.revenue ||
        left.name.localeCompare(right.name, 'es'),
    )
    .slice(0, TOP_PRODUCT_LIMIT)

  return {
    revenue,
    orderCount,
    averageTicket: orderCount === 0 ? 0 : revenue / orderCount,
    cancelledCount,
    byStatus: orderStatusOptions.map((status) => byStatus.get(status) as StatusMetric),
    byDay: [...days.values()].sort((left, right) => left.date.localeCompare(right.date)),
    topProducts,
  }
}
