import { useEffect, useState } from 'react'
import type { Order } from '../../../types'
import { useAuth } from '../../auth/hooks/useAuth'
import { subscribeToOrder } from '../services/orderService'

export function useOrder(orderId: string) {
  const { user } = useAuth()
  const uid = user?.uid ?? null
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setOrder(null)
    setLoading(true)
    setError(null)

    return subscribeToOrder(
      orderId,
      (nextOrder) => {
        setOrder(nextOrder)
        setError(null)
        setLoading(false)
      },
      (message) => {
        setOrder(null)
        setError(message)
        setLoading(false)
      },
    )
  }, [orderId])

  const foreign = Boolean(order && uid && order.userId !== uid)

  return { order: foreign ? null : order, foreign, loading, error }
}
