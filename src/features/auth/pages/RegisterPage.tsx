import { Navigate } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm'
import { useAuth } from '../hooks/useAuth'

export function RegisterPage() {
  const { user, loading } = useAuth()

  if (!loading && user) {
    return <Navigate replace to="/" />
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Crear cuenta</h1>
      <p className="mt-2 text-base leading-relaxed text-stone-600">
        Registrate con un email y una contraseña para entrar a la tienda.
      </p>
      <div className="mt-6">
        <AuthForm mode="register" />
      </div>
    </main>
  )
}
