import { NavLink, Link, Outlet } from 'react-router-dom'
import { useAuth } from '../../auth/hooks/useAuth'

function sectionClass({ isActive }: { isActive: boolean }) {
  return `inline-flex h-11 w-full items-center rounded-lg px-4 text-base font-medium sm:w-auto ${
    isActive ? 'bg-white text-stone-900' : 'text-white'
  }`
}

export function AdminLayout() {
  const { logout } = useAuth()

  return (
    <div className="min-h-dvh bg-stone-100 text-stone-900">
      <header className="border-b border-stone-800 bg-stone-900 text-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold tracking-wide">Panel de administración</p>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <Link
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-white/30 px-4 text-sm font-medium sm:w-auto"
                to="/"
              >
                Volver a la tienda
              </Link>
              <button
                className="h-11 w-full rounded-full border border-white/30 px-4 text-sm font-medium sm:w-auto"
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
