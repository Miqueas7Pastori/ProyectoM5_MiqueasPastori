import type { ReactNode } from 'react'

type LoadingStateProps = {
  children: ReactNode
}

export function LoadingState({ children }: LoadingStateProps) {
  return (
    <div aria-busy="true" className="flex flex-col gap-3" role="status">
      <p className="text-base text-muted">{children}</p>
      <div aria-hidden="true" className="h-40 animate-pulse rounded-xl bg-surface-2" />
    </div>
  )
}
