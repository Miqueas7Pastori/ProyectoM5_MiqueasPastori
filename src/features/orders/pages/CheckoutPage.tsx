import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../../catalog/components/formatPrice'
import { useCart } from '../../cart/hooks/useCart'
import { hasCheckoutErrors, validateCheckout, type CheckoutFieldErrors } from '../validateCheckout'

export function CheckoutPage() {
  const { items, total } = useCart()
  const [recipientName, setRecipientName] = useState('')
  const [contact, setContact] = useState('')
  const [errors, setErrors] = useState<CheckoutFieldErrors>({})
  const [ready, setReady] = useState(false)

  if (items.length === 0) {
    return (
      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
        <h1 className="text-3xl font-semibold tracking-tight">Revisar compra</h1>
        <div className="flex flex-col items-start gap-3 rounded-lg bg-white px-4 py-8">
          <p className="text-base text-stone-600" role="status">
            No hay productos para confirmar.
          </p>
          <Link className="inline-flex h-11 items-center text-base font-medium text-teal-800" to="/">
            Ir al catálogo
          </Link>
        </div>
      </main>
    )
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateCheckout({ recipientName, contact })
    setErrors(nextErrors)
    setReady(!hasCheckoutErrors(nextErrors))
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Revisar compra</h1>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li className="rounded-2xl border border-stone-200 bg-white px-4 py-3" key={item.productId}>
            <h2 className="text-lg font-semibold">{item.name}</h2>
            <p className="text-base text-stone-700">
              Cantidad {item.quantity} · {formatPrice(item.price)}
            </p>
          </li>
        ))}
      </ul>
      <p className="text-lg font-semibold">Total {formatPrice(total)}</p>
      <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1">
          <label className="flex flex-col gap-1 text-sm font-medium text-stone-700" htmlFor="recipient-name">
            Nombre de quien recibe
            <input
              aria-describedby={errors.recipientName ? 'recipient-name-error' : undefined}
              aria-invalid={errors.recipientName ? true : undefined}
              autoComplete="name"
              className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-base text-stone-900"
              id="recipient-name"
              onChange={(event) => setRecipientName(event.target.value)}
              value={recipientName}
            />
          </label>
          {errors.recipientName ? (
            <span className="text-sm font-normal text-red-700" id="recipient-name-error">
              {errors.recipientName}
            </span>
          ) : null}
        </div>
        <div className="flex flex-col gap-1">
          <label className="flex flex-col gap-1 text-sm font-medium text-stone-700" htmlFor="recipient-contact">
            Email o teléfono
            <input
              aria-describedby={errors.contact ? 'recipient-contact-error' : undefined}
              aria-invalid={errors.contact ? true : undefined}
              autoComplete="email"
              className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-base text-stone-900"
              id="recipient-contact"
              onChange={(event) => setContact(event.target.value)}
              value={contact}
            />
          </label>
          {errors.contact ? (
            <span className="text-sm font-normal text-red-700" id="recipient-contact-error">
              {errors.contact}
            </span>
          ) : null}
        </div>
        {ready ? (
          <p className="rounded-lg bg-teal-50 px-3 py-2 text-sm leading-relaxed text-teal-950" role="status">
            Los datos están listos. La confirmación del pedido llega en el siguiente paso.
          </p>
        ) : null}
        <button className="h-11 rounded-lg bg-teal-800 text-base font-medium text-white" type="submit">
          Siguiente paso
        </button>
      </form>
      <p className="text-sm leading-relaxed text-stone-600">
        No pedimos el número de tarjeta. El pago se simula más adelante.
      </p>
    </main>
  )
}
