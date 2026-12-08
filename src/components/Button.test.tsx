import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('muestra el texto y usa el tipo que recibe', () => {
    render(<Button type="submit">Entrar</Button>)

    expect(screen.getByRole('button', { name: 'Entrar' })).toHaveAttribute('type', 'submit')
  })

  it('la variante secondary sigue siendo el mismo control, con el borde', () => {
    render(
      <Button className="px-4" variant="secondary">
        Continuar con Google
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Continuar con Google' })
    expect(button.className).toContain('border')
    expect(button.className).toContain('px-4')
  })

  it('al hacer click avisa, y deshabilitado no vuelve a llamar', () => {
    const onClick = vi.fn()
    const { rerender } = render(<Button onClick={onClick}>Quitar</Button>)

    fireEvent.click(screen.getByRole('button', { name: 'Quitar' }))
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(
      <Button disabled onClick={onClick}>
        Quitar
      </Button>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Quitar' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
