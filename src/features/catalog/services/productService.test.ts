import { startAfter, type QueryDocumentSnapshot } from 'firebase/firestore'
import { describe, expect, it } from 'vitest'
import { ALL_CATEGORIES, PRODUCT_PAGE_SIZE, adminProductQueryConstraints, categoryFilterOf, productQueryConstraints } from './productService'

describe('categoryFilterOf', () => {
  it('no filtra cuando la opción es todas', () => {
    expect(categoryFilterOf(ALL_CATEGORIES)).toBeNull()
    expect(categoryFilterOf('  Todas  ')).toBeNull()
    expect(categoryFilterOf('')).toBeNull()
  })

  it('devuelve la categoría elegida', () => {
    expect(categoryFilterOf('Mates')).toBe('Mates')
  })
})

describe('productQueryConstraints', () => {
  it('arma la primera página de todas con orden y un tope', () => {
    const constraints = productQueryConstraints(ALL_CATEGORIES)
    const kinds = constraints.map((constraint) => constraint.type)

    expect(kinds).toEqual(['orderBy', 'limit'])
    expect(kinds).not.toContain('where')
    expect(kinds).not.toContain('startAfter')
  })

  it('filtra la categoría, ordena por nombre y pide una fila de más para saber si hay otra página', () => {
    const constraints = productQueryConstraints('Mates')
    const kinds = constraints.map((constraint) => constraint.type)

    expect(kinds).toEqual(['where', 'orderBy', 'limit'])
  })

  it('continúa después del último documento de la página anterior', () => {
    const cursor = { id: 'cursor' } as QueryDocumentSnapshot
    const constraints = productQueryConstraints(ALL_CATEGORIES, cursor)
    const kinds = constraints.map((constraint) => constraint.type)

    expect(kinds).toEqual(['orderBy', 'startAfter', 'limit'])
    expect(constraints[1]).toEqual(startAfter(cursor))
    expect(PRODUCT_PAGE_SIZE).toBe(8)
  })
})

describe('adminProductQueryConstraints', () => {
  it('pide el catálogo completo, sin filtro ni tope de la tienda', () => {
    const kinds = adminProductQueryConstraints().map((constraint) => constraint.type)

    expect(kinds).toEqual(['orderBy'])
    expect(kinds).not.toContain('where')
    expect(kinds).not.toContain('limit')
  })
})
