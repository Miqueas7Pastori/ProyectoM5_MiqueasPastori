import { Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/hooks/useAuth'
import { RecentSidebar } from '../features/library/components/RecentSidebar'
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
      <div className="mx-auto grid w-full max-w-7xl items-start lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
          <Outlet />
        </div>
        <div className="px-4 pb-8 lg:sticky lg:top-20 lg:self-start lg:py-8 lg:pr-4 lg:pl-0">
          <RecentSidebar />
        </div>
      </div>
    </div>
  )
}
