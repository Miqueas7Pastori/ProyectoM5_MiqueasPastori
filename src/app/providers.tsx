import type { ReactNode } from 'react'
import { AuthProvider } from '../features/auth/context/AuthContext'
import { CartProvider } from '../features/cart/context/CartContext'
import { LibraryProvider } from '../features/library/context/LibraryContext'

type AppProvidersProps = {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <AuthProvider>
      <LibraryProvider>
        <CartProvider>{children}</CartProvider>
      </LibraryProvider>
    </AuthProvider>
  )
}
