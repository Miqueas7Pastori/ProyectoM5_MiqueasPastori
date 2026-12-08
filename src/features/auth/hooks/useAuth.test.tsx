import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { TestProviders } from '../../../test/TestProviders'
import { useAuth } from './useAuth'

type FirebaseIdentity = {
  uid: string
  email: string | null
  displayName: string | null
}

const harness = vi.hoisted(() => {
  let listener: ((user: FirebaseIdentity | null) => void) | null = null

  return {
    emit(user: FirebaseIdentity | null) {
      listener?.(user)
    },
    hasListener() {
      return listener !== null
    },
    reset() {
      listener = null
    },
    setListener(next: ((user: FirebaseIdentity | null) => void) | null) {
      listener = next
    },
  }
})

vi.mock('../../../lib/firebase', () => ({
  firebaseConfigError: null,
  prepareFirebaseAuth: vi.fn(async () => ({})),
}))

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_auth: unknown, callback: (user: FirebaseIdentity | null) => void) => {
    harness.setListener(callback)
    return () => harness.setListener(null)
  },
  signOut: vi.fn(async () => {
    harness.emit(null)
  }),
  GoogleAuthProvider: class GoogleAuthProvider {
    setCustomParameters() {
      return undefined
    }
  },
  createUserWithEmailAndPassword: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
}))

vi.mock('../services/userProfile', () => ({
  ensureUserProfile: vi.fn(async (identity: FirebaseIdentity) => ({
    uid: identity.uid,
    email: identity.email ?? '',
    displayName: identity.displayName ?? 'Cliente',
    role: identity.uid.startsWith('admin') ? 'admin' : 'customer',
    createdAt: '2026-12-07T00:00:00.000Z',
  })),
}))

async function emitSignedInUser(identity: FirebaseIdentity) {
  await waitFor(() => expect(harness.hasListener()).toBe(true))
  await act(async () => {
    harness.emit(identity)
  })
}

describe('useAuth', () => {
  beforeEach(() => {
    harness.reset()
  })

  it('arranca en carga y sin usuario mientras Firebase no responde', () => {
    const { result } = renderHook(() => useAuth(), { wrapper: TestProviders })

    expect(result.current.loading).toBe(true)
    expect(result.current.user).toBeNull()
  })

  it('publica el rol customer que viene del documento', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: TestProviders })

    await emitSignedInUser({
      uid: 'customer-1',
      email: 'ada@patagonix.test',
      displayName: 'Ada',
    })

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.user).toMatchObject({ uid: 'customer-1', role: 'customer' })
  })

  it('publica el rol admin que viene del documento', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: TestProviders })

    await emitSignedInUser({
      uid: 'admin-1',
      email: 'admin@patagonix.test',
      displayName: 'Admin',
    })

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.user).toMatchObject({ uid: 'admin-1', role: 'admin' })
  })

  it('logout deja la sesión en null cuando Firebase avisa que no hay usuario', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: TestProviders })

    await emitSignedInUser({
      uid: 'customer-1',
      email: 'ada@patagonix.test',
      displayName: 'Ada',
    })
    await waitFor(() => expect(result.current.user?.role).toBe('customer'))

    await act(async () => {
      await result.current.logout()
    })

    expect(result.current.user).toBeNull()
    expect(result.current.loading).toBe(false)
  })
})
