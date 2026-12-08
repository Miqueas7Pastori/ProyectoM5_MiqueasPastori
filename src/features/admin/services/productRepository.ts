import { addDoc, collection, deleteDoc, doc, updateDoc } from 'firebase/firestore'
import { firebaseConfigError, getFirestoreDb } from '../../../lib/firebase'
import type { ProductDraft } from '../validateProductForm'

export type NewProductRecord = ProductDraft & {
  imageUrl: string
  createdAt: string
  updatedAt: string
}

export type ProductUpdateRecord = ProductDraft & {
  updatedAt: string
  imageUrl?: string
}

export async function createProduct(product: NewProductRecord): Promise<string> {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError)
  }

  const created = await addDoc(collection(getFirestoreDb(), 'products'), product)
  return created.id
}

export async function updateProduct(productId: string, product: ProductUpdateRecord): Promise<void> {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError)
  }

  await updateDoc(doc(getFirestoreDb(), 'products', productId), product)
}

export async function deleteProduct(productId: string): Promise<void> {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError)
  }

  await deleteDoc(doc(getFirestoreDb(), 'products', productId))
}
