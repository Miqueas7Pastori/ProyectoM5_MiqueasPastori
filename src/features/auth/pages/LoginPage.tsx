import { Navigate, useLocation } from 'react-router-dom'
import { RouteNotice } from '../components/RouteNotice'
import { AuthForm } from '../components/AuthForm'
import { useAuth } from '../hooks/useAuth'
import { readReturnPath } from '../readReturnPath'

export function LoginPage() {
  const location = useLocation()
  const { user, loading } = useAuth()
  const returnPath = readReturnPath(location.state) ?? '/'

  if (!loading && user) {
    return <Navigate replace to={returnPath} />
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-8">
      <RouteNotice />
      <h1 className="text-3xl font-semibold tracking-tight">Ingresar</h1>
      <p className="mt-2 text-base leading-relaxed text-stone-600">
        Entrá con email y contraseña, o con Google. Las dos formas dejan el mismo perfil.
      </p>
      <div className="mt-6">
        <AuthForm mode="login" />
      </div>
    </main>
  )
}
