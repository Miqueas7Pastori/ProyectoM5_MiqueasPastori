import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useProducts } from './useProducts'

const unsubscribe = vi.hoisted(() => vi.fn())
const subscribeToProducts = vi.hoisted(() =>
  vi.fn((_category: string, onChange: (products: []) => void) => {
    onChange([])
    return unsubscribe
  }),
)

vi.mock('../services/productService', () => ({
  ALL_CATEGORIES: 'todas',
  subscribeToProducts,
  subscribeToCategories: vi.fn((onChange: (categories: string[]) => void) => {
    onChange(['Mates'])
    return vi.fn()
  }),
}))

describe('useProducts', () => {
  beforeEach(() => {
    unsubscribe.mockClear()
    subscribeToProducts.mockClear()
  })

  it('se desuscribe cuando la pantalla deja de estar montada', () => {
    const { unmount } = renderHook(() => useProducts())

    unmount()

    expect(unsubscribe).toHaveBeenCalledOnce()
  })

  it('al elegir una categoría cierra la escucha anterior y abre otra', () => {
    const { result } = renderHook(() => useProducts())

    act(() => {
      result.current.setCategory('Mates')
    })

    expect(unsubscribe).toHaveBeenCalledOnce()
    expect(subscribeToProducts).toHaveBeenLastCalledWith(
      'Mates',
      expect.any(Function),
      expect.any(Function),
      null,
    )
  })
})
