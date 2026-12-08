import type { ReactNode } from 'react'

type ErrorMessageProps = {
  children: ReactNode
}

export function ErrorMessage({ children }: ErrorMessageProps) {
  return (
    <p className="rounded-lg bg-red-50 px-3 py-2 text-sm leading-relaxed text-red-800" role="alert">
      {children}
    </p>
  )
}
