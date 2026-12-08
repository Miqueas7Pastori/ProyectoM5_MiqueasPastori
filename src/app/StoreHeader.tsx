import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/hooks/useAuth'

export function StoreHeader() {
  const { user, loading, logout } = useAuth()

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
        <Link className="text-sm font-semibold tracking-wide text-stone-500" to="/">
          Patagonix Tech
        </Link>
        {loading ? (
          <p className="text-sm text-stone-500">Revisando sesión…</p>
        ) : user ? (
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
            <Link className="inline-flex h-11 items-center text-sm font-medium text-teal-800" to="/cuenta">
              Cuenta
            </Link>
            {user.role === 'admin' ? (
              <Link
                className="inline-flex h-11 items-center rounded-full bg-teal-800 px-4 text-sm font-medium text-white"
                to="/panel"
              >
                Panel
              </Link>
            ) : null}
            <p className="max-w-[40vw] truncate text-sm text-stone-700">
              {user.displayName || user.email}
            </p>
            <button
              className="h-11 shrink-0 rounded-full border border-stone-300 px-4 text-sm font-medium"
              onClick={() => void logout()}
              type="button"
            >
              Salir
            </button>
          </div>
        ) : (
          <Link
            className="inline-flex h-11 items-center rounded-full bg-teal-800 px-4 text-sm font-medium text-white"
            to="/login"
          >
            Ingresar
          </Link>
        )}
      </div>
    </header>
  )
}
