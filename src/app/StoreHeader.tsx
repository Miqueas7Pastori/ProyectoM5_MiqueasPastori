import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/hooks/useAuth'
import { useCart } from '../features/cart/hooks/useCart'
import { ThemeToggle } from './ThemeToggle'

export function StoreHeader() {
  const { user, loading, logout } = useAuth()
  const { unitCount } = useCart()

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <Link className="inline-flex h-11 items-center gap-2 text-sm font-semibold tracking-[0.18em] text-ink" to="/">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-accent" />
          PATAGONIX
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Link className="inline-flex h-11 items-center text-sm font-medium text-muted hover:text-ink" to="/vistos">
            Vistos
          </Link>
          <Link className="inline-flex h-11 items-center text-sm font-medium text-muted hover:text-ink" to="/favoritos">
            Favoritos
          </Link>
          <Link
            className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm font-medium text-ink"
            to="/carrito"
          >
            Carrito ({unitCount})
          </Link>
          <ThemeToggle />
          {loading ? (
            <p className="text-sm text-muted">Revisando sesión…</p>
          ) : user ? (
            <>
              <Link className="inline-flex h-11 items-center text-sm font-medium text-accent" to="/ordenes">
                Mis órdenes
              </Link>
              <Link className="inline-flex h-11 items-center text-sm font-medium text-accent" to="/cuenta">
                Cuenta
              </Link>
              {user.role === 'admin' ? (
                <Link
                  className="inline-flex h-11 items-center rounded-full bg-cta px-4 text-sm font-medium text-cta-ink"
                  to="/panel"
                >
                  Panel
                </Link>
              ) : null}
              <p className="max-w-full truncate text-sm text-muted sm:max-w-[24vw]">
                {user.displayName || user.email}
              </p>
              <button
                className="h-11 shrink-0 rounded-full border border-line px-4 text-sm font-medium text-ink"
                onClick={() => void logout()}
                type="button"
              >
                Salir
              </button>
            </>
          ) : (
            <Link
              className="inline-flex h-11 items-center rounded-full bg-cta px-4 text-sm font-medium text-cta-ink"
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
