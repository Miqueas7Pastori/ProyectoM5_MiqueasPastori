import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TextField } from './TextField'

describe('TextField', () => {
  it('muestra la etiqueta, el valor y el tipo que recibe', () => {
    render(
      <TextField
        id="auth-email"
        label="Email"
        onChange={() => undefined}
        type="email"
        value="ada@patagonix.test"
      />,
    )

    const input = screen.getByLabelText('Email')
    expect(input).toHaveValue('ada@patagonix.test')
    expect(input).toHaveAttribute('type', 'email')
  })

  it('deja el campo vacío y muestra el error asociado, fuera de la etiqueta', () => {
    render(
      <TextField
        error="El email no es válido."
        id="auth-email"
        label="Email"
        onChange={() => undefined}
        value=""
      />,
    )

    const input = screen.getByLabelText('Email')
    expect(input).toHaveValue('')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', 'auth-email-error')
    expect(screen.getByText('El email no es válido.')).toHaveAttribute('id', 'auth-email-error')
  })

  it('avisa el texto nuevo cuando se escribe', () => {
    const onChange = vi.fn()
    render(<TextField id="buscar" label="Buscar por nombre" onChange={onChange} value="" />)

    fireEvent.change(screen.getByLabelText('Buscar por nombre'), { target: { value: 'mate' } })

    expect(onChange).toHaveBeenCalledWith('mate')
  })
})
