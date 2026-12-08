import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry)
    if (statSync(path).isDirectory()) {
      return sourceFiles(path)
    }

    if (path.endsWith('.test.ts') || path.endsWith('.test.tsx')) {
      return []
    }

    return path.endsWith('.ts') || path.endsWith('.tsx') ? [path] : []
  })
}

describe('el cliente no ve AWS', () => {
  it('src no nombra el secret ni importa el SDK', () => {
    const source = sourceFiles(join(process.cwd(), 'src'))
      .map((path) => readFileSync(path, 'utf8'))
      .join('\n')

    expect(source).not.toContain('AWS_SECRET_ACCESS_KEY')
    expect(source).not.toContain('AWS_ACCESS_KEY_ID')
    expect(source).not.toContain('@aws-sdk')
  })
})
