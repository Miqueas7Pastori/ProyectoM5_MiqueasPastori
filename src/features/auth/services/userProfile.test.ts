import { describe, expect, it } from 'vitest'
import { buildNewCustomerProfile, displayNameFromAuth, toUser } from './userProfile'

describe('perfil de usuario', () => {
  it('crea el primer perfil como customer y no acepta otro rol', () => {
    const profile = buildNewCustomerProfile({
      uid: 'uid-1',
      email: 'ada@patagonix.test',
      displayName: 'Ada',
      now: '2026-12-07T12:00:00.000Z',
    })

    expect(profile.role).toBe('customer')
  })

  it('si el documento ya es admin, la lectura no lo baja a customer', () => {
    const profile = toUser('uid-1', {
      email: 'ada@patagonix.test',
      displayName: 'Ada',
      role: 'admin',
      createdAt: '2026-12-07T12:00:00.000Z',
    })

    expect(profile.role).toBe('admin')
  })

  it('usa el nombre de Google y, si no hay, la parte local del email', () => {
    expect(displayNameFromAuth('Ada Lovelace', 'ada@patagonix.test')).toBe('Ada Lovelace')
    expect(displayNameFromAuth('  ', 'ada@patagonix.test')).toBe('ada')
  })
})