import { NavLink, Link, Outlet } from 'react-router-dom'
import { ThemeToggle } from '../../../app/ThemeToggle'
import { useAuth } from '../../auth/hooks/useAuth'

function sectionClass({ isActive }: { isActive: boolean }) {
  return `inline-flex h-11 w-full items-center rounded-lg px-4 text-base font-medium sm:w-auto ${
    isActive ? 'bg-cta text-cta-ink' : 'text-muted'
  }`
}

export function AdminLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold tracking-[0.16em]">Panel de administración</p>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              {user?.email ? (
                <p className="max-w-56 truncate text-sm text-muted" title={user.email}>
                  {user.email}
                </p>
              ) : null}
              <ThemeToggle />
              <Link
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-line px-4 text-sm font-medium sm:w-auto"
                to="/"
              >
                Volver a la tienda
              </Link>
              <button
                className="h-11 w-full rounded-full border border-line px-4 text-sm font-medium sm:w-auto"
                onClick={() => void logout()}
                type="button"
              >
                Salir
              </button>
            </div>
          </div>
          <nav aria-label="Secciones del panel" className="flex flex-col gap-2 sm:flex-row">
            <NavLink className={sectionClass} to="/panel/metricas">
              Métricas
            </NavLink>
            <NavLink className={sectionClass} to="/panel/productos">
              Productos
            </NavLink>
            <NavLink className={sectionClass} to="/panel/ordenes">
              Órdenes
            </NavLink>
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  )
}
