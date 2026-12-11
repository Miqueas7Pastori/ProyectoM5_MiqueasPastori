import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { Card } from '../../../components/Card'
import { EmptyState } from '../../../components/EmptyState'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { LoadingState } from '../../../components/LoadingState'
import { TextField } from '../../../components/TextField'
import { useAuth } from '../../auth/hooks/useAuth'
import { formatPrice } from '../../catalog/components/formatPrice'
import { useCart } from '../../cart/hooks/useCart'
import { buildOrder, buyerFromCheckout } from '../buildOrder'
import { toOrderErrorMessage } from '../orderErrors'
import { createOrder } from '../services/orderRepository'
import { simulatePayment } from '../simulatePayment'
import { hasCheckoutErrors, validateCheckout, type CheckoutFieldErrors, type CheckoutInput } from '../validateCheckout'

type CheckoutPhase = 'idle' | 'processing' | 'done'

const emptyCheckout: CheckoutInput = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  province: '',
  city: '',
  postalCode: '',
  address: '',
  cardNumber: '',
  cardExpiry: '',
  cardCvc: '',
  cardName: '',
}

export function CheckoutPage() {
  const { user } = useAuth()
  const { items, total, clear } = useCart()
  const [form, setForm] = useState<CheckoutInput>({ ...emptyCheckout, email: user?.email ?? '' })
  const [errors, setErrors] = useState<CheckoutFieldErrors>({})
  const [phase, setPhase] = useState<CheckoutPhase>('idle')
  const [formError, setFormError] = useState<string | null>(null)
  const placing = useRef(false)

  function setField(field: keyof CheckoutInput) {
    return (value: string) => {
      setForm((current) => ({ ...current, [field]: value }))
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateCheckout(form)
    setErrors(nextErrors)

    if (hasCheckoutErrors(nextErrors) || !user || placing.current) {
      return
    }

    const order = buildOrder({
      userId: user.uid,
      items,
      total,
      createdAt: new Date().toISOString(),
      buyer: buyerFromCheckout(form),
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
        <div className="flex flex-col items-start gap-3 rounded-lg bg-surface px-4 py-8">
          <p className="text-base text-ink" role="status">
            Pago simulado. El pedido quedó pendiente.
          </p>
          <p className="text-base text-muted">El carrito quedó vacío.</p>
          <Link className="inline-flex h-11 items-center text-base font-medium text-accent" to="/ordenes">
            Ver mis órdenes
          </Link>
          <Link className="inline-flex h-11 items-center text-base font-medium text-accent" to="/">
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
        <EmptyState>
          <p>No hay productos para confirmar.</p>
          <Link className="inline-flex h-11 items-center text-base font-medium text-accent" to="/">
            Ir al catálogo
          </Link>
        </EmptyState>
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
            <h2 className="text-lg font-semibold break-words">{item.name}</h2>
            <p className="text-base text-muted">
              Cantidad {item.quantity} · {formatPrice(item.price)}
            </p>
          </Card>
        ))}
      </ul>
      <p className="text-lg font-semibold">Total {formatPrice(total)}</p>
      <form className="flex flex-col gap-6" noValidate onSubmit={(event) => void handleSubmit(event)}>
        <fieldset className="flex flex-col gap-4" disabled={processing}>
          <legend className="text-lg font-semibold">Datos de quien compra</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField error={errors.firstName} id="checkout-first-name" label="Nombres" onChange={setField('firstName')} value={form.firstName} />
            <TextField error={errors.lastName} id="checkout-last-name" label="Apellidos" onChange={setField('lastName')} value={form.lastName} />
            <TextField autoComplete="email" error={errors.email} id="checkout-email" label="Email" onChange={setField('email')} type="email" value={form.email} />
            <TextField autoComplete="tel" error={errors.phone} id="checkout-phone" inputMode="tel" label="Teléfono" onChange={setField('phone')} value={form.phone} />
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-4" disabled={processing}>
          <legend className="text-lg font-semibold">Envío</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField error={errors.province} id="checkout-province" label="Provincia" onChange={setField('province')} value={form.province} />
            <TextField error={errors.city} id="checkout-city" label="Ciudad" onChange={setField('city')} value={form.city} />
            <TextField error={errors.postalCode} id="checkout-postal" label="Código postal" onChange={setField('postalCode')} value={form.postalCode} />
            <TextField error={errors.address} id="checkout-address" label="Dirección" onChange={setField('address')} value={form.address} />
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-4" disabled={processing}>
          <legend className="text-lg font-semibold">Tarjeta</legend>
          <TextField autoComplete="cc-number" error={errors.cardNumber} id="checkout-card-number" inputMode="numeric" label="Número de tarjeta" onChange={setField('cardNumber')} value={form.cardNumber} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField autoComplete="cc-exp" error={errors.cardExpiry} id="checkout-card-expiry" label="Fecha de vencimiento" onChange={setField('cardExpiry')} placeholder="MM/AA" value={form.cardExpiry} />
            <TextField autoComplete="cc-csc" error={errors.cardCvc} id="checkout-card-cvc" inputMode="numeric" label="Código de seguridad" onChange={setField('cardCvc')} value={form.cardCvc} />
          </div>
          <TextField autoComplete="cc-name" error={errors.cardName} id="checkout-card-name" label="Nombre en la tarjeta" onChange={setField('cardName')} value={form.cardName} />
        </fieldset>
        {processing ? <LoadingState>Procesando el pago…</LoadingState> : null}
        {formError ? <ErrorMessage>{formError}</ErrorMessage> : null}
        <Button disabled={processing} type="submit">
          {processing ? 'Procesando…' : 'Confirmar compra'}
        </Button>
      </form>
      <p className="text-sm leading-relaxed text-muted">
        El pago es simulado. El número, el vencimiento y el código de seguridad no se guardan.
      </p>
    </main>
  )
}
