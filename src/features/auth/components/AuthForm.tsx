import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { toAuthErrorMessage } from '../services/authErrors'
import {
  hasAuthFieldErrors,
  validateAuthForm,
  type AuthFieldErrors,
  type AuthFormMode,
} from '../services/validateAuthForm'
import { readReturnPath } from '../readReturnPath'

type AuthFormProps = {
  mode: AuthFormMode
}

export function AuthForm({ mode }: AuthFormProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const returnPath = readReturnPath(location.state) ?? '/'
  const { login, register, loginWithGoogle, configError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const isRegister = mode === 'register'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const errors = validateAuthForm({
      mode,
      email,
      password,
      confirmPassword,
    })
    setFieldErrors(errors)

    if (hasAuthFieldErrors(errors)) {
      return
    }

    if (configError) {
      setFormError(configError)
      return
    }

    setSubmitting(true)

    try {
      if (isRegister) {
        await register(email.trim(), password)
      } else {
        await login(email.trim(), password)
      }
      navigate(returnPath)
    } catch (error) {
      setFormError(toAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleGoogle() {
    setFormError(null)

    if (configError) {
      setFormError(configError)
      return
    }

    setSubmitting(true)

    try {
      await loginWithGoogle()
      navigate(returnPath)
    } catch (error) {
      setFormError(toAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={(event) => void handleSubmit(event)}>
      {formError ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {formError}
        </p>
      ) : null}

      <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
        Email
        <input
          autoComplete="email"
          className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-base text-stone-900"
          onChange={(event) => setEmail(event.target.value)}
          type="email"
          value={email}
        />
        {fieldErrors.email ? <span className="font-normal text-red-700">{fieldErrors.email}</span> : null}
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
        Contraseña
        <input
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-base text-stone-900"
          onChange={(event) => setPassword(event.target.value)}
          type="password"
          value={password}
        />
        {fieldErrors.password ? (
          <span className="font-normal text-red-700">{fieldErrors.password}</span>
        ) : null}
      </label>

      {isRegister ? (
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
          Repetir contraseña
          <input
            autoComplete="new-password"
            className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-base text-stone-900"
            onChange={(event) => setConfirmPassword(event.target.value)}
            type="password"
            value={confirmPassword}
          />
          {fieldErrors.confirmPassword ? (
            <span className="font-normal text-red-700">{fieldErrors.confirmPassword}</span>
          ) : null}
        </label>
      ) : null}

      <button
        className="mt-2 h-11 rounded-lg bg-teal-800 text-base font-medium text-white disabled:opacity-60"
        disabled={submitting}
        type="submit"
      >
        {submitting ? 'Esperá…' : isRegister ? 'Crear cuenta' : 'Entrar'}
      </button>

      <button
        className="h-11 rounded-lg border border-stone-300 bg-white text-base font-medium text-stone-800 disabled:opacity-60"
        disabled={submitting}
        onClick={() => void handleGoogle()}
        type="button"
      >
        Continuar con Google
      </button>

      <p className="text-sm text-stone-600">
        {isRegister ? (
          <>
            ¿Ya tenés cuenta?{' '}
            <Link className="font-medium text-teal-800" state={location.state} to="/login">
              Ingresar
            </Link>
          </>
        ) : (
          <>
            ¿No tenés cuenta?{' '}
            <Link className="font-medium text-teal-800" state={location.state} to="/registro">
              Crear cuenta
            </Link>
          </>
        )}
      </p>
    </form>
  )
}
