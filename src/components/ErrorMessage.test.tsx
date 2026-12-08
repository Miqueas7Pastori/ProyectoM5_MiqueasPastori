import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ErrorMessage } from './ErrorMessage'

describe('ErrorMessage', () => {
  it('muestra la frase de esa pantalla en un alert', () => {
    render(<ErrorMessage>No pudimos leer tus órdenes.</ErrorMessage>)

    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos leer tus órdenes.')
  })
})
