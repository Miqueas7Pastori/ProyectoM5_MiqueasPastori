import { Link, useParams } from 'react-router-dom'
import { Card } from '../../../components/Card'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { formatPrice } from '../../catalog/components/formatPrice'
import { useOrder } from '../hooks/useOrder'
import { orderStatusLabel } from '../orderStatusLabel'

export function OrderPage() {
  const { orderId = '' } = useParams()
  const { order, foreign, loading, error } = useOrder(orderId)

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
      <Link className="inline-flex h-11 items-center text-base font-medium text-teal-800" to="/ordenes">
        Volver a mis órdenes
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">Detalle de la orden</h1>
      {loading ? <p className="text-base text-stone-600">Cargando la orden…</p> : null}
      {error ? (
        <ErrorMessage>{error}</ErrorMessage>
      ) : null}
      {!loading && !error && foreign ? (
        <p className="rounded-lg bg-white px-4 py-8 text-base text-stone-600" role="status">
          Esa orden no es tuya.
        </p>
      ) : null}
      {!loading && !error && !foreign && !order ? (
        <p className="rounded-lg bg-white px-4 py-8 text-base text-stone-600" role="status">
          No encontramos esa orden.
        </p>
      ) : null}
      {!loading && !error && order ? (
        <article className="flex flex-col gap-4">
          <p className="text-base text-stone-700">{orderStatusLabel(order.status)}</p>
          <ul className="flex flex-col gap-3">
            {order.items.map((item) => (
              <Card as="li" className="px-4 py-3" key={item.productId}>
                <h2 className="text-lg font-semibold">{item.name}</h2>
                <p className="text-base text-stone-700">Cantidad {item.quantity}</p>
                <p className="text-base text-stone-700">{formatPrice(item.price)}</p>
              </Card>
            ))}
          </ul>
          <p className="text-lg font-semibold">Total {formatPrice(order.total)}</p>
        </article>
      ) : null}
    </main>
  )
}
