import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { TextField } from '../../../components/TextField'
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
      {formError ? <ErrorMessage>{formError}</ErrorMessage> : null}

      <TextField
        autoComplete="email"
        error={fieldErrors.email}
        id="auth-email"
        label="Email"
        onChange={setEmail}
        type="email"
        value={email}
      />

      <TextField
        autoComplete={isRegister ? 'new-password' : 'current-password'}
        error={fieldErrors.password}
        id="auth-password"
        label="Contraseña"
        onChange={setPassword}
        type="password"
        value={password}
      />

      {isRegister ? (
        <TextField
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
          id="auth-confirm-password"
          label="Repetir contraseña"
          onChange={setConfirmPassword}
          type="password"
          value={confirmPassword}
        />
      ) : null}

      <Button className="mt-2" disabled={submitting} type="submit">
        {submitting ? 'Esperá…' : isRegister ? 'Crear cuenta' : 'Entrar'}
      </Button>

      <Button disabled={submitting} onClick={() => void handleGoogle()} type="button" variant="secondary">
        Continuar con Google
      </Button>

      <p className="text-sm text-stone-600">
        {isRegister ? (
          <>
            ¿Ya tenés cuenta?{' '}
            <Link className="inline-flex h-11 items-center font-medium text-teal-800" state={location.state} to="/login">
              Ingresar
            </Link>
          </>
        ) : (
          <>
            ¿No tenés cuenta?{' '}
            <Link className="inline-flex h-11 items-center font-medium text-teal-800" state={location.state} to="/registro">
              Crear cuenta
            </Link>
          </>
        )}
      </p>
    </form>
  )
}
