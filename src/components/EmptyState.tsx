import type { ReactNode } from 'react'

type EmptyStateProps = {
  children: ReactNode
}

export function EmptyState({ children }: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-start gap-3 rounded-xl bg-surface px-4 py-8 text-base text-muted"
      role="status"
    >
      {children}
    </div>
  )
}
