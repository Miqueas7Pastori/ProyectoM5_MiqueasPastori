import { Link } from 'react-router-dom'
import { formatPrice } from '../../catalog/components/formatPrice'
import { formatOrderDate } from '../formatOrderDate'
import { useUserOrders } from '../hooks/useUserOrders'
import { orderStatusLabel } from '../orderStatusLabel'

export function OrdersPage() {
  const { orders, loading, error } = useUserOrders()

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Mis órdenes</h1>
      {loading ? <p className="text-base text-stone-600">Cargando tus órdenes…</p> : null}
      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm leading-relaxed text-red-800" role="alert">
          {error}
        </p>
      ) : null}
      {!loading && !error && orders.length === 0 ? (
        <p className="rounded-lg bg-white px-4 py-8 text-base text-stone-600" role="status">
          Todavía no tenés compras.
        </p>
      ) : null}
      {!loading && !error && orders.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                className="flex min-h-11 flex-col gap-1 rounded-2xl border border-stone-200 bg-white px-4 py-3"
                to={`/ordenes/${order.id}`}
              >
                <h2 className="text-base font-semibold">{formatOrderDate(order.createdAt)}</h2>
                <p className="text-lg font-semibold">Total {formatPrice(order.total)}</p>
                <p className="text-base text-stone-700">{orderStatusLabel(order.status)}</p>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  )
}
