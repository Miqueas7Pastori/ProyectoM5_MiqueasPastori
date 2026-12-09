import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/hooks/useAuth'
import { useCart } from '../features/cart/hooks/useCart'

export function StoreHeader() {
  const { user, loading, logout } = useAuth()
  const { unitCount } = useCart()

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link className="inline-flex h-11 items-center text-sm font-semibold tracking-wide text-stone-500" to="/">
          Patagonix Tech
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            className="inline-flex h-11 items-center rounded-full border border-stone-300 px-4 text-sm font-medium"
            to="/carrito"
          >
            Carrito ({unitCount})
          </Link>
          <Link className="inline-flex h-11 items-center text-sm font-medium text-teal-800" to="/vistos">
            Vistos
          </Link>
          <Link className="inline-flex h-11 items-center text-sm font-medium text-teal-800" to="/favoritos">
            Favoritos
          </Link>
          {loading ? (
            <p className="text-sm text-stone-500">Revisando sesión…</p>
          ) : user ? (
            <>
              <Link className="inline-flex h-11 items-center text-sm font-medium text-teal-800" to="/ordenes">
                Mis órdenes
              </Link>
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
              <p className="max-w-full truncate text-sm text-stone-700 sm:max-w-[40vw]">
                {user.displayName || user.email}
              </p>
              <button
                className="h-11 shrink-0 rounded-full border border-stone-300 px-4 text-sm font-medium"
                onClick={() => void logout()}
                type="button"
              >
                Salir
              </button>
            </>
          ) : (
          <Link
            className="inline-flex h-11 items-center rounded-full bg-teal-800 px-4 text-sm font-medium text-white"
            to="/login"
          >
            Ingresar
          </Link>
        )}
        </div>
      </div>
    </header>
  )
}
