import { useState } from 'react'
import { Card } from '../../../components/Card'
import { EmptyState } from '../../../components/EmptyState'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { LoadingState } from '../../../components/LoadingState'
import { controlClass } from '../../../components/TextField'
import { formatPrice } from '../../catalog/components/formatPrice'
import type { Order, OrderStatus } from '../../../types'
import { formatOrderDate } from '../../orders/formatOrderDate'
import { useAdminOrders } from '../../orders/hooks/useAdminOrders'
import { toOrderStatusErrorMessage } from '../../orders/orderErrors'
import { ALL_ORDER_STATUSES, type OrderStatusFilter } from '../../orders/orderQuery'
import { orderStatusLabel, orderStatusOptions } from '../../orders/orderStatusLabel'
import { updateOrderStatus } from '../../orders/services/orderRepository'

const selectClass = `${controlClass} w-full`

function emptyMessage(status: OrderStatusFilter): string {
  if (status === ALL_ORDER_STATUSES) {
    return 'Todavía no hay órdenes para administrar.'
  }

  return 'No hay órdenes en ese estado.'
}

function OrderCard({
  order,
  saving,
  onChangeStatus,
}: {
  order: Order
  saving: boolean
  onChangeStatus: (status: OrderStatus) => void
}) {
  return (
    <Card as="li" className="flex flex-col gap-2 px-4 py-3">
      <h2 className="break-all text-lg font-semibold">Cliente {order.userId}</h2>
      <p className="text-base text-stone-800">{formatOrderDate(order.createdAt)}</p>
      <p className="text-base font-semibold text-stone-900">Total {formatPrice(order.total)}</p>
      <p className="text-base text-stone-700">{orderStatusLabel(order.status)}</p>
      <label className="flex min-w-0 flex-col gap-1 break-all text-sm font-medium text-stone-700" htmlFor={`order-status-${order.id}`}>
        Cambiar estado de {order.id}
        <select
          className={selectClass}
          disabled={saving}
          id={`order-status-${order.id}`}
          onChange={(event) => {
            const next = event.target.value
            if (orderStatusOptions.includes(next as OrderStatus) && next !== order.status) {
              onChangeStatus(next as OrderStatus)
            }
          }}
          value={order.status}
        >
          {orderStatusOptions.map((status) => (
            <option key={status} value={status}>
              {orderStatusLabel(status)}
            </option>
          ))}
        </select>
      </label>
    </Card>
  )
}

export function AdminOrdersPage() {
  const [status, setStatus] = useState<OrderStatusFilter>(ALL_ORDER_STATUSES)
  const { orders, loading, error } = useAdminOrders(status)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)

  async function changeStatus(orderId: string, next: OrderStatus) {
    setSavingId(orderId)
    setStatusError(null)

    try {
      await updateOrderStatus(orderId, next)
    } catch (caught) {
      setStatusError(toOrderStatusErrorMessage(caught))
    } finally {
      setSavingId(null)
    }
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Órdenes</h1>
      <label className="flex flex-col gap-1 text-sm font-medium text-stone-700" htmlFor="admin-order-status">
        Estado
        <select
          className={selectClass}
          id="admin-order-status"
          onChange={(event) => setStatus(event.target.value as OrderStatusFilter)}
          value={status}
        >
          <option value={ALL_ORDER_STATUSES}>Todas</option>
          {orderStatusOptions.map((option) => (
            <option key={option} value={option}>
              {orderStatusLabel(option)}
            </option>
          ))}
        </select>
      </label>
      {loading ? <LoadingState>Cargando órdenes…</LoadingState> : null}
      {error ? <ErrorMessage>{error}</ErrorMessage> : null}
      {statusError ? <ErrorMessage>{statusError}</ErrorMessage> : null}
      {!loading && !error && orders.length === 0 ? <EmptyState>{emptyMessage(status)}</EmptyState> : null}
      {!loading && !error && orders.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              onChangeStatus={(next) => void changeStatus(order.id, next)}
              order={order}
              saving={savingId === order.id}
            />
          ))}
        </ul>
      ) : null}
    </main>
  )
}
