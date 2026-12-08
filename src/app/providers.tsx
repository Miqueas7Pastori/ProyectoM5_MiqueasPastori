import type { ReactNode } from 'react'
import { AuthProvider } from '../features/auth/context/AuthContext'
import { CartProvider } from '../features/cart/context/CartContext'

type AppProvidersProps = {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <AuthProvider>
      <CartProvider>{children}</CartProvider>
    </AuthProvider>
  )
}
