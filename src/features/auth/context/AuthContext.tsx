import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { firebaseConfigError, getFirebaseAuth } from '../../../lib/firebase'
import { loginWithEmail, logout as logoutFromService, registerWithEmail } from '../services/authService'

export type AuthUser = {
  uid: string
  email: string
}

type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  configError: string | null
  register: (email: string, password: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(firebaseConfigError === null)

  useEffect(() => {
    if (firebaseConfigError) {
      return
    }

    const unsubscribe = onAuthStateChanged(getFirebaseAuth(), (firebaseUser) => {
      setUser(
        firebaseUser
          ? {
              uid: firebaseUser.uid,
              email: firebaseUser.email ?? '',
            }
          : null,
      )
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const register = useCallback(async (email: string, password: string) => {
    await registerWithEmail(email, password)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    await loginWithEmail(email, password)
  }, [])

  const logout = useCallback(async () => {
    await logoutFromService()
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      configError: firebaseConfigError,
      register,
      login,
      logout,
    }),
    [user, loading, register, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
