import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { firebaseConfigError, prepareFirebaseAuth } from '../../../lib/firebase'
import type { User } from '../../../types'
import { loginWithEmail, loginWithGoogle, logout as logoutFromService, registerWithEmail } from '../services/authService'
import { toAuthErrorMessage } from '../services/authErrors'
import { ensureUserProfile } from '../services/userProfile'

type AuthContextValue = {
  user: User | null
  loading: boolean
  configError: string | null
  profileError: string | null
  register: (email: string, password: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  loginWithGoogle: () => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(firebaseConfigError === null)
  const [profileError, setProfileError] = useState<string | null>(null)

  useEffect(() => {
    if (firebaseConfigError) {
      return
    }

    let active = true
    let unsubscribe = () => {}

    void prepareFirebaseAuth()
      .then((auth) => {
      if (!active) {
        return
      }

      unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (!firebaseUser) {
          setUser(null)
          setProfileError(null)
          setLoading(false)
          return
        }

        setLoading(true)

        void ensureUserProfile(firebaseUser)
          .then((profile) => {
            if (!active) {
              return
            }
            setUser(profile)
            setProfileError(null)
          })
          .catch((error: unknown) => {
            if (!active) {
              return
            }
            setUser(null)
            setProfileError(toAuthErrorMessage(error))
          })
          .finally(() => {
            if (active) {
              setLoading(false)
            }
          })
      })
    })
      .catch((error: unknown) => {
        if (!active) {
          return
        }
        setProfileError(toAuthErrorMessage(error))
        setLoading(false)
      })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const register = useCallback(async (email: string, password: string) => {
    await registerWithEmail(email, password)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    await loginWithEmail(email, password)
  }, [])

  const signInWithGoogle = useCallback(async () => {
    await loginWithGoogle()
  }, [])

  const logout = useCallback(async () => {
    await logoutFromService()
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      configError: firebaseConfigError,
      profileError,
      register,
      login,
      loginWithGoogle: signInWithGoogle,
      logout,
    }),
    [user, loading, profileError, register, login, signInWithGoogle, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
