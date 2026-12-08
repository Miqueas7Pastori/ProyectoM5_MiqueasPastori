import { useEffect, useState } from 'react'
import type { Order } from '../../../types'
import type { OrderStatusFilter } from '../orderQuery'
import { subscribeToAdminOrders } from '../services/orderService'

export function useAdminOrders(status: OrderStatusFilter) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    return subscribeToAdminOrders(
      status,
      (nextOrders) => {
        setOrders(nextOrders)
        setError(null)
        setLoading(false)
      },
      (message) => {
        setOrders([])
        setError(message)
        setLoading(false)
      },
    )
  }, [status])

  return { orders, loading, error }
}
