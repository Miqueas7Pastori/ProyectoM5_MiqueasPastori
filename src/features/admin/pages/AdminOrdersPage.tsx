import { useState } from 'react'
import { Button } from '../../../components/Button'
import { Card } from '../../../components/Card'
import { EmptyState } from '../../../components/EmptyState'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { LoadingState } from '../../../components/LoadingState'
import { controlClass } from '../../../components/TextField'
import { formatPrice } from '../../catalog/components/formatPrice'
import type { Order, OrderStatus } from '../../../types'
import { formatOrderDate } from '../../orders/formatOrderDate'
import { useAdminOrders } from '../../orders/hooks/useAdminOrders'
import { toOrderDeleteErrorMessage, toOrderStatusErrorMessage } from '../../orders/orderErrors'
import { ALL_ORDER_STATUSES, type OrderStatusFilter } from '../../orders/orderQuery'
import { orderStatusLabel, orderStatusOptions } from '../../orders/orderStatusLabel'
import { deleteOrder, updateOrderStatus } from '../../orders/services/orderRepository'

const selectClass = `${controlClass} w-full`

function emptyMessage(status: OrderStatusFilter): string {
  if (status === ALL_ORDER_STATUSES) {
    return 'Todavía no hay órdenes para administrar.'
  }

  return 'No hay órdenes en ese estado.'
}

function buyerName(order: Order): string {
  const buyer = order.buyer
  if (!buyer) {
    return `Cliente ${order.userId}`
  }

  const name = `${buyer.firstName} ${buyer.lastName}`.trim()
  return name || `Cliente ${order.userId}`
}

function OrderCard({
  order,
  saving,
  onChangeStatus,
  onDelete,
}: {
  order: Order
  saving: boolean
  onChangeStatus: (status: OrderStatus) => void
  onDelete: () => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const buyer = order.buyer
  const name = buyerName(order)

  async function confirmDelete() {
    setDeleting(true)
    setDeleteError(null)

    try {
      await onDelete()
      setConfirming(false)
    } catch (caught) {
      setDeleteError(toOrderDeleteErrorMessage(caught))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Card as="li" className="flex flex-col gap-2 px-4 py-3">
      <h2 className="break-words text-lg font-semibold">{buyerName(order)}</h2>
      <p className="text-base text-ink">{formatOrderDate(order.createdAt)}</p>
      <p className="text-base font-semibold text-ink">Total {formatPrice(order.total)}</p>
      {order.items.length > 0 ? (
        <ul className="flex flex-col gap-1 text-base text-ink">
          {order.items.map((item) => (
            <li key={item.productId}>
              {item.name} × {item.quantity}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-base text-muted">Sin productos</p>
      )}
      <p className="text-base text-muted">{orderStatusLabel(order.status)}</p>
      <button
        aria-expanded={open}
        className="inline-flex h-11 w-fit items-center text-base font-medium text-accent"
        onClick={() => setOpen((current) => !current)}
        type="button"
      >
        Más información
      </button>
      {open ? (
        buyer ? (
          <dl className="grid gap-2 text-base sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted">Nombres</dt>
              <dd>{buyer.firstName}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Apellidos</dt>
              <dd>{buyer.lastName}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Email</dt>
              <dd className="break-all">{buyer.email}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Teléfono</dt>
              <dd>{buyer.phone}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Provincia</dt>
              <dd>{buyer.province}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Ciudad</dt>
              <dd>{buyer.city}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Código postal</dt>
              <dd>{buyer.postalCode}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Dirección</dt>
              <dd>{buyer.address}</dd>
            </div>
          </dl>
        ) : (
          <p className="text-base text-muted">Este pedido no tiene datos de envío.</p>
        )
      ) : null}
      <label className="flex min-w-0 flex-col gap-1 break-all text-sm font-medium text-muted" htmlFor={`order-status-${order.id}`}>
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
      {confirming ? (
        <div className="flex flex-col gap-2">
          <p className="text-base leading-relaxed text-ink">
            ¿Eliminar el pedido de {name}? Deja de verse en el panel y en el historial de quien compró.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              className="h-11 w-full rounded-lg bg-red-800 px-4 text-base font-medium text-white disabled:opacity-60 sm:w-auto"
              disabled={deleting || saving}
              onClick={() => void confirmDelete()}
              type="button"
            >
              {deleting ? 'Eliminando…' : 'Sí, eliminar'}
            </button>
            <Button className="w-full px-4 sm:w-auto" disabled={deleting} onClick={() => setConfirming(false)} type="button" variant="secondary">
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <Button className="w-fit px-4" disabled={saving} onClick={() => setConfirming(true)} type="button" variant="secondary">
          Eliminar
        </Button>
      )}
      {deleteError ? <ErrorMessage>{deleteError}</ErrorMessage> : null}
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
    <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Órdenes</h1>
      <label className="flex flex-col gap-1 text-sm font-medium text-muted" htmlFor="admin-order-status">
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
              onDelete={() => deleteOrder(order.id)}
              order={order}
              saving={savingId === order.id}
            />
          ))}
        </ul>
      ) : null}
    </main>
  )
}
