import { FirebaseError } from 'firebase/app'
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  type DocumentData,
  type Unsubscribe,
} from 'firebase/firestore'
import { firebaseConfigError, getFirestoreDb } from '../../../lib/firebase'
import type { Product } from '../../../types'

export const PRODUCT_LIST_LIMIT = 24

export function toProduct(id: string, data: DocumentData): Product {
  return {
    id,
    name: typeof data.name === 'string' ? data.name : '',
    description: typeof data.description === 'string' ? data.description : '',
    price: typeof data.price === 'number' ? data.price : 0,
    category: typeof data.category === 'string' ? data.category : '',
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
    stock: typeof data.stock === 'number' ? data.stock : 0,
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : '',
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
  }
}

function toCatalogError(error: unknown): string {
  if (error instanceof FirebaseError && error.code === 'permission-denied') {
    return 'No pudimos leer los productos. Publicá firestore.rules para abrir la lectura del catálogo.'
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'No pudimos cargar los productos.'
}

export function subscribeToProducts(
  onChange: (products: Product[]) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (firebaseConfigError) {
    onError('No se puede mostrar el catálogo hasta configurar Firebase.')
    return () => {}
  }

  const productsQuery = query(
    collection(getFirestoreDb(), 'products'),
    orderBy('name'),
    limit(PRODUCT_LIST_LIMIT),
  )

  return onSnapshot(
    productsQuery,
    (snapshot) => {
      onChange(snapshot.docs.map((product) => toProduct(product.id, product.data())))
    },
    (error) => {
      onError(toCatalogError(error))
    },
  )
}
