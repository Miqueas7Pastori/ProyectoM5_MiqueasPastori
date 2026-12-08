import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { Card } from '../../../components/Card'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { TextField } from '../../../components/TextField'
import { useAuth } from '../../auth/hooks/useAuth'
import { formatPrice } from '../../catalog/components/formatPrice'
import { useCart } from '../../cart/hooks/useCart'
import { buildOrder } from '../buildOrder'
import { toOrderErrorMessage } from '../orderErrors'
import { createOrder } from '../services/orderRepository'
import { simulatePayment } from '../simulatePayment'
import { hasCheckoutErrors, validateCheckout, type CheckoutFieldErrors } from '../validateCheckout'

type CheckoutPhase = 'idle' | 'processing' | 'done'

export function CheckoutPage() {
  const { user } = useAuth()
  const { items, total, clear } = useCart()
  const [recipientName, setRecipientName] = useState('')
  const [contact, setContact] = useState('')
  const [errors, setErrors] = useState<CheckoutFieldErrors>({})
  const [phase, setPhase] = useState<CheckoutPhase>('idle')
  const [formError, setFormError] = useState<string | null>(null)
  const placing = useRef(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateCheckout({ recipientName, contact })
    setErrors(nextErrors)

    if (hasCheckoutErrors(nextErrors) || !user || placing.current) {
      return
    }

    const order = buildOrder({
      userId: user.uid,
      items,
      total,
      createdAt: new Date().toISOString(),
    })

    placing.current = true
    setPhase('processing')
    setFormError(null)

    try {
      await simulatePayment()
      await createOrder(order)
      clear()
      setPhase('done')
    } catch (error) {
      placing.current = false
      setPhase('idle')
      setFormError(toOrderErrorMessage(error))
    }
  }

  if (phase === 'done') {
    return (
      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
        <h1 className="text-3xl font-semibold tracking-tight">Revisar compra</h1>
        <div className="flex flex-col items-start gap-3 rounded-lg bg-white px-4 py-8">
          <p className="text-base text-teal-950" role="status">
            Pago simulado. El pedido quedó pendiente.
          </p>
          <p className="text-base text-stone-600">El carrito quedó vacío.</p>
          <Link className="inline-flex h-11 items-center text-base font-medium text-teal-800" to="/ordenes">
            Ver mis órdenes
          </Link>
          <Link className="inline-flex h-11 items-center text-base font-medium text-teal-800" to="/">
            Ir al catálogo
          </Link>
        </div>
      </main>
    )
  }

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

  const processing = phase === 'processing'

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Revisar compra</h1>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <Card as="li" className="px-4 py-3" key={item.productId}>
            <h2 className="text-lg font-semibold">{item.name}</h2>
            <p className="text-base text-stone-700">
              Cantidad {item.quantity} · {formatPrice(item.price)}
            </p>
          </Card>
        ))}
      </ul>
      <p className="text-lg font-semibold">Total {formatPrice(total)}</p>
      <form className="flex flex-col gap-4" noValidate onSubmit={(event) => void handleSubmit(event)}>
        <TextField
          autoComplete="name"
          disabled={processing}
          error={errors.recipientName}
          id="recipient-name"
          label="Nombre de quien recibe"
          onChange={setRecipientName}
          value={recipientName}
        />
        <TextField
          autoComplete="email"
          disabled={processing}
          error={errors.contact}
          id="recipient-contact"
          label="Email o teléfono"
          onChange={setContact}
          value={contact}
        />
        {processing ? (
          <p className="rounded-lg bg-teal-50 px-3 py-2 text-sm leading-relaxed text-teal-950" role="status">
            Procesando el pago…
          </p>
        ) : null}
        {formError ? <ErrorMessage>{formError}</ErrorMessage> : null}
        <Button disabled={processing} type="submit">
          {processing ? 'Procesando…' : 'Confirmar compra'}
        </Button>
      </form>
      <p className="text-sm leading-relaxed text-stone-600">
        El pago es simulado. No pedimos el número de tarjeta.
      </p>
    </main>
  )
}
