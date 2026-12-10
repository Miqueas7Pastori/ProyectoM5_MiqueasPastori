import { Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/hooks/useAuth'
import { CartPreview } from '../features/cart/components/CartPreview'
import { RecentSidebar } from '../features/library/components/RecentSidebar'
import { StoreHeader } from './StoreHeader'

export function StoreLayout() {
  const { configError, profileError } = useAuth()

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <StoreHeader />
      {configError ? (
        <p className="w-full max-w-6xl break-words px-4 pt-4 text-sm leading-relaxed text-ink sm:px-8" role="status">
          {configError}
        </p>
      ) : null}
      {profileError ? (
        <p
          className="w-full max-w-6xl break-words px-4 pt-4 text-sm leading-relaxed text-danger sm:px-8"
          role="alert"
        >
          {profileError}
        </p>
      ) : null}
      <div className="flex w-full flex-col items-start gap-6 px-4 sm:px-8 lg:flex-row lg:items-start lg:gap-x-10">
        <div className="w-full min-w-0 lg:max-w-6xl">
          <Outlet />
        </div>
        <div className="flex w-full min-w-0 flex-col gap-4 pb-8 lg:sticky lg:top-20 lg:min-w-72 lg:flex-1 lg:self-start lg:pt-8">
          <div className="lg:min-h-[26rem]">
            <CartPreview />
          </div>
          <div className="lg:min-h-[22rem]">
            <RecentSidebar />
          </div>
        </div>
      </div>
    </div>
  )
}
