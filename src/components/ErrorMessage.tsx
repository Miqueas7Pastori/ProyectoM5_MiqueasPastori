import type { ReactNode } from 'react'

type ErrorMessageProps = {
  children: ReactNode
}

export function ErrorMessage({ children }: ErrorMessageProps) {
  return (
    <p className="rounded-lg bg-danger-bg px-3 py-2 text-sm leading-relaxed text-danger" role="alert">
      {children}
    </p>
  )
}
