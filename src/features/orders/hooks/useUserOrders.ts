import { useEffect, useState } from 'react'
import type { Order } from '../../../types'
import { useAuth } from '../../auth/hooks/useAuth'
import { subscribeToUserOrders } from '../services/orderService'

export function useUserOrders() {
  const { user } = useAuth()
  const uid = user?.uid ?? null
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!uid) {
      setOrders([])
      setLoading(false)
      return
    }

    setOrders([])
    setLoading(true)
    setError(null)

    return subscribeToUserOrders(
      uid,
      (nextOrders) => {
        setOrders(nextOrders)
        setError(null)
        setLoading(false)
      },
      (message) => {
        setError(message)
        setLoading(false)
      },
    )
  }, [uid])

  return { orders, loading, error }
}
