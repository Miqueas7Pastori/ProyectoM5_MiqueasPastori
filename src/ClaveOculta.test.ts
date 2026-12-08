import { describe, expect, it } from 'vitest'

const sources = import.meta.glob<string>('/src/**/*.{ts,tsx}', {
  eager: true,
  import: 'default',
  query: '?raw',
})

function clientSource(): string {
  return Object.entries(sources)
    .filter(([path]) => !path.endsWith('.test.ts') && !path.endsWith('.test.tsx'))
    .map(([, text]) => text)
    .join('\n')
}

describe('el cliente no ve AWS', () => {
  it('src no nombra el secret ni importa el SDK', () => {
    const source = clientSource()

    expect(source).not.toContain('AWS_SECRET_ACCESS_KEY')
    expect(source).not.toContain('AWS_ACCESS_KEY_ID')
    expect(source).not.toContain('@aws-sdk')
  })
})
