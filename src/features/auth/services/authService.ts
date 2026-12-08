import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import { prepareFirebaseAuth } from '../../../lib/firebase'

export async function registerWithEmail(email: string, password: string): Promise<void> {
  const auth = await prepareFirebaseAuth()
  await createUserWithEmailAndPassword(auth, email, password)
}

export async function loginWithEmail(email: string, password: string): Promise<void> {
  const auth = await prepareFirebaseAuth()
  await signInWithEmailAndPassword(auth, email, password)
}

export async function loginWithGoogle(): Promise<void> {
  const auth = await prepareFirebaseAuth()
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  await signInWithPopup(auth, provider)
}

export async function logout(): Promise<void> {
  const auth = await prepareFirebaseAuth()
  await signOut(auth)
}
