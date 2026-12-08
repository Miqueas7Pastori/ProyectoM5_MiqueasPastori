import { FirebaseError } from 'firebase/app'
import { doc, runTransaction, type DocumentData } from 'firebase/firestore'
import type { User, UserRole } from '../../../types'
import { getFirestoreDb } from '../../../lib/firebase'

export function displayNameFromAuth(displayName: string | null, email: string | null): string {
  const name = displayName?.trim()
  if (name) {
    return name
  }

  const address = email?.trim()
  if (address) {
    return address.split('@')[0] || address
  }

  return 'Cliente'
}

export function buildNewCustomerProfile(input: {
  uid: string
  email: string
  displayName: string
  now: string
}): User {
  return {
    uid: input.uid,
    email: input.email,
    displayName: input.displayName,
    role: 'customer',
    createdAt: input.now,
  }
}

export function toUser(uid: string, data: DocumentData): User {
  const role: UserRole = data.role === 'admin' ? 'admin' : 'customer'

  return {
    uid,
    email: typeof data.email === 'string' ? data.email : '',
    displayName: typeof data.displayName === 'string' ? data.displayName : '',
    role,
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : '',
  }
}

type AuthIdentity = {
  uid: string
  email: string | null
  displayName: string | null
}

export async function ensureUserProfile(identity: AuthIdentity): Promise<User> {
  const userRef = doc(getFirestoreDb(), 'users', identity.uid)

  try {
    return await runTransaction(getFirestoreDb(), async (transaction) => {
      const snapshot = await transaction.get(userRef)

      if (snapshot.exists()) {
        return toUser(identity.uid, snapshot.data())
      }

      const profile = buildNewCustomerProfile({
        uid: identity.uid,
        email: identity.email ?? '',
        displayName: displayNameFromAuth(identity.displayName, identity.email),
        now: new Date().toISOString(),
      })

      transaction.set(userRef, {
        email: profile.email,
        displayName: profile.displayName,
        role: profile.role,
        createdAt: profile.createdAt,
      })

      return profile
    })
  } catch (error) {
    if (error instanceof FirebaseError && error.code === 'permission-denied') {
      throw new Error(
        'No pudimos guardar tu perfil. Publicá firestore.rules: la cuenta solo puede crearse como customer.',
      )
    }

    throw error
  }
}
