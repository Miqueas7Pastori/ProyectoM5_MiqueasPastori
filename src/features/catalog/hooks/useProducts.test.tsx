import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useProducts } from './useProducts'

const unsubscribe = vi.hoisted(() => vi.fn())

vi.mock('../services/productService', () => ({
  subscribeToProducts: vi.fn((onChange: (products: []) => void) => {
    onChange([])
    return unsubscribe
  }),
}))

describe('useProducts', () => {
  it('se desuscribe cuando la pantalla deja de estar montada', () => {
    const { unmount } = renderHook(() => useProducts())

    unmount()

    expect(unsubscribe).toHaveBeenCalledOnce()
  })
})
