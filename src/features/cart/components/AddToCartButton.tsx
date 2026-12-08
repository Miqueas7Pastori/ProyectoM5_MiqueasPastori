import { Button } from '../../../components/Button'
import type { Product } from '../../../types'
import { useCart } from '../hooks/useCart'
import { toCartItem } from '../toCartItem'

type AddToCartButtonProps = {
  product: Product
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addItem } = useCart()

  return (
    <Button className="w-full" onClick={() => addItem(toCartItem(product))} type="button">
      Agregar al carrito
    </Button>
  )
}
