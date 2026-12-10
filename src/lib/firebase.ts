import { getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app'
import { getAuth, setPersistence, browserLocalPersistence, type Auth } from 'firebase/auth'
import { doc, getFirestore, type DocumentReference, type Firestore } from 'firebase/firestore'
import { getStorage, type FirebaseStorage } from 'firebase/storage'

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

let firebaseApp: FirebaseApp | null = null
let firebaseAuth: Auth | null = null
let storage: FirebaseStorage | null = null

type FirestoreSdk = {
  db: Firestore
  doc: typeof doc
}

const firestoreSdkKey = '__patagonixFirestoreSdk'

function getFirebaseApp(): FirebaseApp {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError)
  }

  if (!firebaseApp) {
    firebaseApp = getApps()[0] ?? initializeApp(firebaseOptions)
  }

  return firebaseApp
}

function firestoreSdk(): FirestoreSdk {
  const holder = globalThis as typeof globalThis & { [firestoreSdkKey]?: FirestoreSdk }
  if (!holder[firestoreSdkKey]) {
    holder[firestoreSdkKey] = {
      db: getFirestore(getFirebaseApp()),
      doc,
    }
  }

  return holder[firestoreSdkKey]
}

export function getFirebaseAuth(): Auth {
  if (!firebaseAuth) {
    firebaseAuth = getAuth(getFirebaseApp())
  }

  return firebaseAuth
}

export async function prepareFirebaseAuth(): Promise<Auth> {
  const auth = getFirebaseAuth()
  await setPersistence(auth, browserLocalPersistence)
  return auth
}

export function getFirestoreDb(): Firestore {
  return firestoreSdk().db
}

export function documentRef(collectionName: string, id: string): DocumentReference {
  const sdk = firestoreSdk()
  return sdk.doc(sdk.db, collectionName, id)
}

export function getFirebaseStorage(): FirebaseStorage {
  if (!storage) {
    storage = getStorage(getFirebaseApp())
  }

  return storage
}
