import { initializeApp, type FirebaseOptions } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'

const firebaseEnvNames = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
] as const

type FirebaseEnvName = (typeof firebaseEnvNames)[number]

const firebaseEnv: Record<FirebaseEnvName, string> = {
  VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? '',
  VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ?? '',
  VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? '',
  VITE_FIREBASE_STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ?? '',
  VITE_FIREBASE_MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '',
  VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID?.trim() ?? '',
}

const missingFirebaseEnv = firebaseEnvNames.filter((name) => firebaseEnv[name] === '')

export const firebaseConfigError =
  missingFirebaseEnv.length > 0
    ? `Firebase no está configurado. Copiá .env.example a .env y completá: ${missingFirebaseEnv.join(', ')}.`
    : null

const firebaseOptions: FirebaseOptions = {
  apiKey: firebaseEnv.VITE_FIREBASE_API_KEY,
  authDomain: firebaseEnv.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: firebaseEnv.VITE_FIREBASE_PROJECT_ID,
  storageBucket: firebaseEnv.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: firebaseEnv.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: firebaseEnv.VITE_FIREBASE_APP_ID,
}

let firebaseAuth: Auth | null = null

export function getFirebaseAuth(): Auth {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError)
  }

  if (!firebaseAuth) {
    firebaseAuth = getAuth(initializeApp(firebaseOptions))
  }

  return firebaseAuth
}
