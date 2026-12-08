import { render, type RenderOptions } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { TestProviders } from './TestProviders'

type ProviderOptions = Omit<RenderOptions, 'wrapper'> & {
  initialEntries?: string[]
}

export function renderWithProviders(ui: ReactElement, options: ProviderOptions = {}) {
  const { initialEntries = ['/'], ...renderOptions } = options

  function Wrapper({ children }: { children: ReactNode }) {
    return <TestProviders initialEntries={initialEntries}>{children}</TestProviders>
  }

  return render(ui, { ...renderOptions, wrapper: Wrapper })
}
