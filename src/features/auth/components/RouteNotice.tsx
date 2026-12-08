import { useLocation } from 'react-router-dom'

function readNotice(state: unknown): string | null {
  if (!state || typeof state !== 'object' || !('notice' in state)) {
    return null
  }

  const notice = state.notice
  return typeof notice === 'string' ? notice : null
}

export function RouteNotice() {
  const location = useLocation()
  const notice = readNotice(location.state)

  if (!notice) {
    return null
  }

  return (
    <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-amber-950" role="status">
      {notice}
    </p>
  )
}
