import { Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/hooks/useAuth'
import { StoreHeader } from './StoreHeader'

export function StoreLayout() {
  const { configError, profileError } = useAuth()

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <StoreHeader />
      {configError ? (
        <p
          className="mx-auto max-w-6xl break-words px-4 pt-4 text-sm leading-relaxed text-ink"
          role="status"
        >
          {configError}
        </p>
      ) : null}
      {profileError ? (
        <p className="mx-auto max-w-6xl break-words px-4 pt-4 text-sm leading-relaxed text-danger" role="alert">
          {profileError}
        </p>
      ) : null}
      <Outlet />
    </div>
  )
}
