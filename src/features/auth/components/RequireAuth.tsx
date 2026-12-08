import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function SessionStatus() {
  return <p className="px-4 py-8 text-sm text-stone-500">Revisando sesión…</p>
}

export function RequireAuth() {
  const { user, loading } = useAuth()

  if (loading) {
    return <SessionStatus />
  }

  if (!user) {
    return <Navigate replace state={{ notice: 'Ingresá para ver tu cuenta.' }} to="/login" />
  }

  return <Outlet />
}

export function RequireAdmin() {
  const { user, loading } = useAuth()

  if (loading) {
    return <SessionStatus />
  }

  if (!user) {
    return <Navigate replace state={{ notice: 'Ingresá para entrar al panel.' }} to="/login" />
  }

  if (user.role !== 'admin') {
    return (
      <Navigate
        replace
        state={{ notice: 'El panel es solo para administración.' }}
        to="/"
      />
    )
  }

  return <Outlet />
}
