import type { ReactNode } from 'react'

type LoadingStateProps = {
  children: ReactNode
}

export function LoadingState({ children }: LoadingStateProps) {
  return (
    <div aria-busy="true" className="flex flex-col gap-3" role="status">
      <p className="text-base text-stone-600">{children}</p>
      <div aria-hidden="true" className="h-24 animate-pulse rounded-2xl bg-stone-200" />
    </div>
  )
}
