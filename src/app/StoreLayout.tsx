import { Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/hooks/useAuth'
import { StoreHeader } from './StoreHeader'

export function StoreLayout() {
  const { configError, profileError } = useAuth()

  return (
    <div className="min-h-dvh bg-stone-50 text-stone-900">
      <StoreHeader />
      {configError ? (
        <p
          className="mx-auto max-w-5xl break-words px-4 pt-4 text-sm leading-relaxed text-amber-950"
          role="status"
        >
          {configError}
        </p>
      ) : null}
      {profileError ? (
        <p className="mx-auto max-w-5xl break-words px-4 pt-4 text-sm leading-relaxed text-red-800" role="alert">
          {profileError}
        </p>
      ) : null}
      <Outlet />
    </div>
  )
}
