import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../features/auth/context/AuthContext'

type TestProvidersProps = {
  children: ReactNode
  initialEntries?: string[]
}

export function TestProviders({ children, initialEntries = ['/'] }: TestProvidersProps) {
  return (
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>{children}</AuthProvider>
    </MemoryRouter>
  )
}
