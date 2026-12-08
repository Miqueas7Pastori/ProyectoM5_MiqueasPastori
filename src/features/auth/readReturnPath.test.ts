import { describe, expect, it } from 'vitest'
import { readReturnPath } from './readReturnPath'

describe('readReturnPath', () => {
  it('acepta una ruta interna', () => {
    expect(readReturnPath({ from: '/checkout' })).toBe('/checkout')
  })

  it('ignora una dirección externa', () => {
    expect(readReturnPath({ from: 'https://evil.test' })).toBeNull()
    expect(readReturnPath({ from: '//evil.test' })).toBeNull()
    expect(readReturnPath(null)).toBeNull()
  })
})
