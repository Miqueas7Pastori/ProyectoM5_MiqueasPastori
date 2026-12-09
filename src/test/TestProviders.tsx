import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../features/auth/context/AuthContext'
import { CartProvider } from '../features/cart/context/CartContext'
import { LibraryProvider } from '../features/library/context/LibraryContext'

type TestProvidersProps = {
  children: ReactNode
  initialEntries?: string[]
}

export function TestProviders({ children, initialEntries = ['/'] }: TestProvidersProps) {
  return (
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <LibraryProvider>
          <CartProvider>{children}</CartProvider>
        </LibraryProvider>
      </AuthProvider>
    </MemoryRouter>
  )
}
