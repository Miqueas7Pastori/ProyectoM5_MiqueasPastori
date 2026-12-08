import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../features/auth/context/AuthContext'
import { CartProvider } from '../features/cart/context/CartContext'

type TestProvidersProps = {
  children: ReactNode
  initialEntries?: string[]
}

export function TestProviders({ children, initialEntries = ['/'] }: TestProvidersProps) {
  return (
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <CartProvider>{children}</CartProvider>
      </AuthProvider>
    </MemoryRouter>
  )
}
