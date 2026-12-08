import { Navigate, useLocation } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm'
import { useAuth } from '../hooks/useAuth'
import { readReturnPath } from '../readReturnPath'

export function RegisterPage() {
  const location = useLocation()
  const { user, loading } = useAuth()
  const returnPath = readReturnPath(location.state) ?? '/'

  if (!loading && user) {
    return <Navigate replace to={returnPath} />
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Crear cuenta</h1>
      <p className="mt-2 text-base leading-relaxed text-stone-600">
        Creá la cuenta con email o entrá con Google. El perfil arranca como cliente.
      </p>
      <div className="mt-6">
        <AuthForm mode="register" />
      </div>
    </main>
  )
}
