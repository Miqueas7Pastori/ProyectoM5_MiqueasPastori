import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { CartItem } from '../../../types'
import { CartProvider } from '../context/CartContext'
import { GUEST_CART_KEY, readGuestCart } from '../guestCart'
import { useCart } from './useCart'

const mate: CartItem = {
  productId: 'mate-1',
  name: 'Mate calabaza',
  price: 15000,
  quantity: 1,
  stock: 10,
}

const bombilla: CartItem = {
  productId: 'bombilla-1',
  name: 'Bombilla de acero',
  price: 8000,
  quantity: 1,
  stock: 5,
}

const auth = vi.hoisted(() => ({ uid: null as string | null }))
const carts = vi.hoisted(() => ({
  byUid: {} as Record<string, CartItem[]>,
  saves: [] as Array<{ uid: string; items: CartItem[] }>,
}))

vi.mock('../../auth/hooks/useAuth', () => ({
  useAuth: () => ({
    user: auth.uid
      ? {
          uid: auth.uid,
          email: `${auth.uid}@patagonix.test`,
          displayName: auth.uid,
          role: 'customer' as const,
          createdAt: '2026-12-07T00:00:00.000Z',
        }
      : null,
    loading: false,
    configError: null,
    profileError: null,
    register: vi.fn(),
    login: vi.fn(),
    loginWithGoogle: vi.fn(),
    logout: vi.fn(),
  }),
}))

vi.mock('../services/cartRepository', () => ({
  subscribeToUserCart: (
    uid: string,
    onChange: (cart: { items: CartItem[]; updatedAt: string }) => void,
  ) => {
    onChange({
      items: carts.byUid[uid] ?? [],
      updatedAt: '2026-12-07T00:00:00.000Z',
    })
    return () => {}
  },
  saveUserCart: async (uid: string, items: CartItem[]) => {
    carts.saves.push({ uid, items })
    carts.byUid[uid] = items
  },
}))

function wrapper({ children }: { children: ReactNode }) {
  return <CartProvider>{children}</CartProvider>
}

describe('persistencia del carrito', () => {
  beforeEach(() => {
    auth.uid = null
    carts.byUid = {}
    carts.saves = []
    sessionStorage.clear()
  })

  it('recupera el carrito del invitado al volver a montar', () => {
    const first = renderHook(() => useCart(), { wrapper })

    act(() => {
      first.result.current.addItem(mate)
    })

    first.unmount()

    const second = renderHook(() => useCart(), { wrapper })

    expect(second.result.current.items).toEqual([mate])
    expect(JSON.parse(sessionStorage.getItem(GUEST_CART_KEY) ?? '[]')).toEqual([mate])
  })

  it('al entrar fusiona sin perder unidades y al salir no deja ese carrito en pantalla', () => {
    carts.byUid.ada = [{ ...mate, name: 'Mate de Ada', quantity: 2, price: 14000 }]

    const { result, rerender } = renderHook(() => useCart(), { wrapper })

    act(() => {
      result.current.addItem(mate)
    })

    act(() => {
      auth.uid = 'ada'
      rerender()
    })

    expect(result.current.items).toEqual([{ ...mate, name: 'Mate de Ada', quantity: 3, price: 14000 }])
    expect(carts.saves.at(-1)).toMatchObject({
      uid: 'ada',
      items: [{ ...mate, name: 'Mate de Ada', quantity: 3, price: 14000 }],
    })
    expect(readGuestCart()).toEqual([])

    act(() => {
      auth.uid = null
      rerender()
    })

    expect(result.current.items).toEqual([])

    carts.byUid.bea = [bombilla]

    act(() => {
      auth.uid = 'bea'
      rerender()
    })

    expect(result.current.items).toEqual([bombilla])
  })

  it('al vaciar guarda el carrito vacío de esa cuenta', () => {
    auth.uid = 'ada'
    carts.byUid.ada = [mate]

    const { result } = renderHook(() => useCart(), { wrapper })

    expect(result.current.items).toEqual([mate])

    act(() => {
      result.current.clear()
    })

    expect(result.current.items).toEqual([])
    expect(carts.byUid.ada).toEqual([])
  })
})
