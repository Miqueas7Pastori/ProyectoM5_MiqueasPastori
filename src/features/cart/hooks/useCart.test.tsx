import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import type { CartItem } from '../../../types'
import { CartProvider } from '../context/CartContext'
import { useCart } from './useCart'

vi.mock('../../auth/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
    loading: false,
    configError: null,
    profileError: null,
    register: vi.fn(),
    login: vi.fn(),
    loginWithGoogle: vi.fn(),
    logout: vi.fn(),
  }),
}))

const mate: CartItem = {
  productId: 'mate-1',
  name: 'Mate calabaza',
  price: 15000,
  quantity: 1,
  stock: 10,
}

function wrapper({ children }: { children: ReactNode }) {
  return <CartProvider>{children}</CartProvider>
}

describe('useCart', () => {
  it('agrega, cambia la cantidad y vacía', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    expect(result.current.items).toEqual([])
    expect(result.current.unitCount).toBe(0)
    expect(result.current.total).toBe(0)

    act(() => {
      result.current.addItem(mate)
    })

    expect(result.current.items).toEqual([mate])
    expect(result.current.unitCount).toBe(1)
    expect(result.current.total).toBe(15000)

    act(() => {
      result.current.setQuantity(mate.productId, 2)
    })

    expect(result.current.items).toEqual([{ ...mate, quantity: 2 }])
    expect(result.current.unitCount).toBe(2)
    expect(result.current.total).toBe(30000)

    act(() => {
      result.current.clear()
    })

    expect(result.current.items).toEqual([])
    expect(result.current.unitCount).toBe(0)
    expect(result.current.total).toBe(0)
  })

  it('avisa si se usa fuera del provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useCart())).toThrow('useCart tiene que usarse dentro de CartProvider')
  })
})
