import { useCart } from '../hooks/useCart'

export function CartNotice() {
  const { notice } = useCart()

  if (!notice) {
    return null
  }

  return (
    <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-amber-950" role="alert">
      {notice}
    </p>
  )
}
