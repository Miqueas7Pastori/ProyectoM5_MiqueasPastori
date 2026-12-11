import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../features/auth/hooks/useAuth'
import { useCart } from '../features/cart/hooks/useCart'
import { ThemeToggle } from './ThemeToggle'

export function StoreHeader() {
  const { user, loading, logout } = useAuth()
  const { unitCount } = useCart()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) {
      return
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  function closeMenu() {
    setOpen(false)
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            aria-controls="menu-tienda"
            aria-expanded={open}
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            className="relative z-50 inline-flex h-11 w-11 flex-col items-center justify-center gap-1.5"
            onClick={() => setOpen((current) => !current)}
            type="button"
          >
            <span aria-hidden="true" className="h-0.5 w-5 bg-ink" />
            <span aria-hidden="true" className="h-0.5 w-5 bg-ink" />
            <span aria-hidden="true" className="h-0.5 w-5 bg-ink" />
          </button>
          <Link className="inline-flex h-11 items-center gap-2 text-sm font-semibold tracking-[0.18em] text-ink" to="/">
            <svg aria-hidden="true" className="h-5 w-8 text-accent" viewBox="0 0 36 20">
              <path d="M1 19 L8 9 L12 13 L18 3 L23 11 L27 7 L35 19 Z" fill="currentColor" />
            </svg>
            PATAGONIX
          </Link>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          {loading ? <p className="text-sm text-muted">Revisando sesión…</p> : null}
          {!loading && !user ? (
            <>
              <Link className="inline-flex h-9 shrink-0 items-center px-2 text-sm font-medium text-ink" to="/login">
                Iniciar sesión
              </Link>
              <Link
                className="inline-flex h-9 shrink-0 items-center rounded-full bg-cta px-3 text-sm font-medium text-cta-ink"
                to="/registro"
              >
                Crear cuenta
              </Link>
            </>
          ) : null}
          {!loading && user ? (
            <>
              <p className="max-w-32 truncate text-sm text-muted sm:max-w-56" title={user.email}>
                {user.email}
              </p>
              <button
                className="h-9 shrink-0 rounded-full border border-line px-3 text-sm font-medium text-ink"
                onClick={() => void logout()}
                type="button"
              >
                Cerrar sesión
              </button>
            </>
          ) : null}
          <ThemeToggle />
        </div>
      </div>
      {open ? (
        <button
          aria-label="Cerrar el menú"
          className="fixed inset-0 z-30 bg-black/40"
          onClick={closeMenu}
          type="button"
        />
      ) : null}
      <nav
        aria-hidden={!open}
        aria-label="Menú de la tienda"
        className={`fixed top-0 left-0 z-40 flex h-dvh w-72 flex-col gap-1 border-r border-line bg-surface py-4 transition-transform duration-200 ${
          open ? 'translate-x-0' : 'pointer-events-none -translate-x-full'
        }`}
        id="menu-tienda"
      >
        <p className="px-4 pb-2 text-xs font-semibold tracking-[0.16em] text-muted">MENÚ</p>
        <Link className="flex h-11 items-center px-4 text-base font-medium text-ink" onClick={closeMenu} to="/vistos">
          Vistos
        </Link>
        <Link className="flex h-11 items-center px-4 text-base font-medium text-ink" onClick={closeMenu} to="/favoritos">
          Favoritos
        </Link>
        <Link className="flex h-11 items-center px-4 text-base font-medium text-ink" onClick={closeMenu} to="/carrito">
          Carrito ({unitCount})
        </Link>
        {loading ? null : user?.role === 'admin' ? (
          <>
            <Link className="flex h-11 items-center px-4 text-base font-medium text-ink" onClick={closeMenu} to="/panel/productos">
              Panel de Productos
            </Link>
            <Link className="flex h-11 items-center px-4 text-base font-medium text-ink" onClick={closeMenu} to="/panel/metricas">
              Métricas
            </Link>
            <Link className="flex h-11 items-center px-4 text-base font-medium text-ink" onClick={closeMenu} to="/panel/ordenes">
              Órdenes
            </Link>
            <button
              className="mx-4 mt-2 h-11 rounded-lg border border-line text-base font-medium text-ink"
              onClick={() => void logout()}
              type="button"
            >
              Cerrar sesión
            </button>
          </>
        ) : user ? (
          <>
            <Link className="flex h-11 items-center px-4 text-base font-medium text-ink" onClick={closeMenu} to="/ordenes">
              Mis compras
            </Link>
            <Link className="flex h-11 items-center px-4 text-base font-medium text-ink" onClick={closeMenu} to="/cuenta">
              Cuenta
            </Link>
            <button
              className="mx-4 mt-2 h-11 rounded-lg border border-line text-base font-medium text-ink"
              onClick={() => void logout()}
              type="button"
            >
              Cerrar sesión
            </button>
          </>
        ) : (
          <>
            <Link className="mx-4 mt-2 inline-flex h-11 items-center justify-center rounded-lg bg-cta text-base font-medium text-cta-ink" onClick={closeMenu} to="/login">
              Ingresar
            </Link>
            <Link className="mx-4 inline-flex h-11 items-center justify-center rounded-lg border border-line text-base font-medium text-ink" onClick={closeMenu} to="/registro">
              Crear cuenta
            </Link>
          </>
        )}
        <div className="mt-auto px-4 pt-4">
          <ThemeToggle />
        </div>
      </nav>
    </header>
  )
}
