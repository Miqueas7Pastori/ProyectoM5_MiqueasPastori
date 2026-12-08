import type { Product } from '../../../types'
import { useCart } from '../hooks/useCart'
import { toCartItem } from '../toCartItem'

type AddToCartButtonProps = {
  product: Product
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addItem } = useCart()

  return (
    <button
      className="h-11 w-full rounded-lg bg-teal-800 text-base font-medium text-white"
      onClick={() => addItem(toCartItem(product))}
      type="button"
    >
      Agregar al carrito
    </button>
  )
}
