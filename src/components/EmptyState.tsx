import type { ReactNode } from 'react'

type EmptyStateProps = {
  children: ReactNode
}

export function EmptyState({ children }: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-start gap-3 rounded-lg bg-white px-4 py-8 text-base text-stone-600"
      role="status"
    >
      {children}
    </div>
  )
}
