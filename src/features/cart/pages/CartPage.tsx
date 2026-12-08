import { Link } from 'react-router-dom'
import { formatPrice } from '../../catalog/components/formatPrice'
import { CartNotice } from '../components/CartNotice'
import { useCart } from '../hooks/useCart'

export function CartPage() {
  const { items, total, setQuantity, removeItem } = useCart()

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Carrito</h1>
      <CartNotice />
      {items.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-lg bg-white px-4 py-8">
          <p className="text-base text-stone-600" role="status">
            El carrito está vacío.
          </p>
          <Link className="inline-flex h-11 items-center text-base font-medium text-teal-800" to="/">
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-4">
            {items.map((item) => (
              <li className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4" key={item.productId}>
                <h2 className="text-lg font-semibold">{item.name}</h2>
                <p className="text-base text-stone-700">{formatPrice(item.price)}</p>
                <label className="flex flex-col gap-1 text-sm font-medium text-stone-700" htmlFor={`cantidad-${item.productId}`}>
                  Cantidad de {item.name}
                  <input
                    className="h-11 w-24 rounded-lg border border-stone-300 bg-white px-3 text-base text-stone-900"
                    id={`cantidad-${item.productId}`}
                    inputMode="numeric"
                    min={1}
                    onChange={(event) => {
                      const quantity = Number(event.target.value)
                      if (!Number.isInteger(quantity)) {
                        return
                      }
                      setQuantity(item.productId, quantity)
                    }}
                    type="number"
                    value={item.quantity}
                  />
                </label>
                <button
                  aria-label={`Quitar ${item.name}`}
                  className="h-11 rounded-lg border border-stone-300 text-base font-medium text-stone-800"
                  onClick={() => removeItem(item.productId)}
                  type="button"
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>
          <p className="text-lg font-semibold">Total {formatPrice(total)}</p>
          <Link
            className="inline-flex h-11 items-center justify-center rounded-lg bg-teal-800 text-base font-medium text-white"
            to="/checkout"
          >
            Revisar compra
          </Link>
        </>
      )}
    </main>
  )
}
