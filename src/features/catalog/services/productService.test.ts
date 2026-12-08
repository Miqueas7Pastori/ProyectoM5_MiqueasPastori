import { describe, expect, it } from 'vitest'
import { ALL_CATEGORIES, adminProductQueryConstraints, categoryFilterOf, productQueryConstraints } from './productService'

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
  it('arma la consulta de todas sin where', () => {
    const constraints = productQueryConstraints(ALL_CATEGORIES)
    const kinds = constraints.map((constraint) => constraint.type)

    expect(kinds).not.toContain('where')
    expect(kinds).toContain('orderBy')
  })

  it('agrega where de categoría y no ordena por otro campo en el servidor', () => {
    const constraints = productQueryConstraints('Mates')
    const kinds = constraints.map((constraint) => constraint.type)

    expect(kinds[0]).toBe('where')
    expect(kinds).not.toContain('orderBy')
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
