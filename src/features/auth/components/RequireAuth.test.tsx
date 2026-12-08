import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../../../app/App'
import { CartProvider } from '../../cart/context/CartContext'
import type { User } from '../../../types'

const auth = vi.hoisted(() => ({
  state: {
    user: null as User | null,
    loading: false,
    configError: null as string | null,
    profileError: null as string | null,
    register: vi.fn(),
    login: vi.fn(),
    loginWithGoogle: vi.fn(),
    logout: vi.fn(),
  },
}))

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => auth.state,
}))

const customer: User = {
  uid: 'customer-1',
  email: 'ada@patagonix.test',
  displayName: 'Ada',
  role: 'customer',
  createdAt: '2026-12-07T00:00:00.000Z',
}

const admin: User = {
  ...customer,
  uid: 'admin-1',
  email: 'admin@patagonix.test',
  displayName: 'Admin',
  role: 'admin',
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <CartProvider>
        <App />
      </CartProvider>
    </MemoryRouter>,
  )
}

describe('rutas protegidas', () => {
  beforeEach(() => {
    auth.state = {
      ...auth.state,
      user: null,
      loading: false,
    }
  })

  it('un visitante que escribe /panel vuelve al login con un aviso', () => {
    renderAt('/panel')

    expect(screen.getByRole('heading', { name: 'Ingresar' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Ingresá para entrar al panel.')
    expect(screen.queryByRole('heading', { name: 'Panel' })).not.toBeInTheDocument()
  })

  it('un customer que escribe /panel vuelve a la tienda y no ve el panel', () => {
    auth.state = { ...auth.state, user: customer }
    renderAt('/panel')

    expect(screen.getByRole('heading', { name: /tienda patagonix/i })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('El panel es solo para administración.')
    expect(screen.queryByRole('heading', { name: 'Panel' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Panel' })).not.toBeInTheDocument()
  })

  it('un admin que entra a /panel ve el placeholder', () => {
    auth.state = { ...auth.state, user: admin }
    renderAt('/panel')

    expect(screen.getByRole('heading', { name: 'Panel' })).toBeInTheDocument()
  })

  it('una ruta de sesión manda al login si no hay usuario', () => {
    renderAt('/cuenta')

    expect(screen.getByRole('heading', { name: 'Ingresar' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Ingresá para ver tu cuenta.')
  })

  it('no decide el destino mientras el perfil está cargando', () => {
    auth.state = { ...auth.state, user: null, loading: true }
    renderAt('/panel')

    expect(screen.getAllByText('Revisando sesión…').length).toBeGreaterThan(0)
    expect(screen.queryByRole('heading', { name: 'Ingresar' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Panel' })).not.toBeInTheDocument()
  })
})