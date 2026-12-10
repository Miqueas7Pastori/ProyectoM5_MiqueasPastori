import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { App } from './App'
import { AppProviders } from './providers'

describe('pantalla inicial', () => {
  it('muestra la tienda', () => {
    render(
      <MemoryRouter>
        <AppProviders>
          <App />
        </AppProviders>
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /patagonix gaming/i })).toBeInTheDocument()
  })
})
