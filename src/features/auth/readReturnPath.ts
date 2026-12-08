export function readReturnPath(state: unknown): string | null {
  if (!state || typeof state !== 'object' || !('from' in state)) {
    return null
  }

  const from = state.from
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//') || from.includes('://')) {
    return null
  }

  return from
}
