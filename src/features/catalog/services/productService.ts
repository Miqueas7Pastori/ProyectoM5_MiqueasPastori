import { FirebaseError } from 'firebase/app'
import {
  collection,
  limit,
  doc,
  onSnapshot,
  orderBy,
  query,
  startAfter,
  where,
  type DocumentData,
  type QueryConstraint,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from 'firebase/firestore'
import { firebaseConfigError, getFirestoreDb } from '../../../lib/firebase'
import type { Product } from '../../../types'

export const PRODUCT_LIST_LIMIT = 24
export const PRODUCT_PAGE_SIZE = 8
export const ALL_CATEGORIES = 'todas'

export type ProductPageInfo = {
  hasNext: boolean
  nextCursor: QueryDocumentSnapshot | null
}

export function categoryFilterOf(category: string): string | null {
  const value = category.trim()
  if (value === '' || value.toLowerCase() === ALL_CATEGORIES) {
    return null
  }

  return value
}

export function productQueryConstraints(
  category: string,
  cursor?: QueryDocumentSnapshot | null,
): QueryConstraint[] {
  const filter = categoryFilterOf(category)
  const constraints: QueryConstraint[] = []

  if (filter) {
    constraints.push(where('category', '==', filter))
  }

  constraints.push(orderBy('name'))
  if (cursor) {
    constraints.push(startAfter(cursor))
  }
  constraints.push(limit(PRODUCT_PAGE_SIZE + 1))
  return constraints
}

export function adminProductQueryConstraints(): QueryConstraint[] {
  return [orderBy('name')]
}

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

function toCatalogError(error: unknown, fallback = 'No pudimos cargar los productos.'): string {
  if (error instanceof FirebaseError && error.code === 'permission-denied') {
    return 'No pudimos leer los productos. Publicá firestore.rules para abrir la lectura del catálogo.'
  }

  if (error instanceof FirebaseError && error.code === 'failed-precondition') {
    return 'Falta el índice de categoría y nombre. Publicalo con firestore.indexes.json.'
  }

  if (error instanceof FirebaseError && (error.code === 'unavailable' || error.code === 'deadline-exceeded')) {
    return `${fallback} Revisá tu conexión.`
  }

  return fallback
}

function byName(left: Product, right: Product): number {
  return left.name.localeCompare(right.name, 'es')
}

export function subscribeToProducts(
  category: string,
  onChange: (products: Product[], page: ProductPageInfo) => void,
  onError: (message: string) => void,
  cursor: QueryDocumentSnapshot | null = null,
): Unsubscribe {
  if (firebaseConfigError) {
    onError('No se puede mostrar el catálogo hasta configurar Firebase.')
    return () => {}
  }

  const productsQuery = query(
    collection(getFirestoreDb(), 'products'),
    ...productQueryConstraints(category, cursor),
  )

  return onSnapshot(
    productsQuery,
    (snapshot) => {
      const visible = snapshot.docs.slice(0, PRODUCT_PAGE_SIZE)
      const products = visible.map((product) => toProduct(product.id, product.data()))
      onChange(products.sort(byName), {
        hasNext: snapshot.docs.length > PRODUCT_PAGE_SIZE,
        nextCursor: visible.at(-1) ?? null,
      })
    },
    (error) => {
      onError(toCatalogError(error))
    },
  )
}

export function subscribeToAdminProducts(
  onChange: (products: Product[]) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (firebaseConfigError) {
    onError('No se puede mostrar el catálogo hasta configurar Firebase.')
    return () => {}
  }

  const productsQuery = query(collection(getFirestoreDb(), 'products'), ...adminProductQueryConstraints())

  return onSnapshot(
    productsQuery,
    (snapshot) => {
      const products = snapshot.docs.map((product) => toProduct(product.id, product.data()))
      onChange(products.sort(byName))
    },
    (error) => {
      onError(toCatalogError(error))
    },
  )
}

export function subscribeToProduct(
  productId: string,
  onChange: (product: Product | null) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (firebaseConfigError) {
    onError('No se puede mostrar el producto hasta configurar Firebase.')
    return () => {}
  }

  const id = productId.trim()
  if (!id) {
    onChange(null)
    return () => {}
  }

  return onSnapshot(
    doc(getFirestoreDb(), 'products', id),
    (snapshot) => {
      if (!snapshot.exists()) {
        onChange(null)
        return
      }

      onChange(toProduct(snapshot.id, snapshot.data()))
    },
    (error) => {
      onError(toCatalogError(error, 'No pudimos cargar el producto.'))
    },
  )
}

export function subscribeToCategories(
  onChange: (categories: string[]) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (firebaseConfigError) {
    onChange([])
    return () => {}
  }

  const categoriesQuery = query(
    collection(getFirestoreDb(), 'products'),
    orderBy('category'),
    limit(PRODUCT_LIST_LIMIT),
  )

  return onSnapshot(
    categoriesQuery,
    (snapshot) => {
      const names = new Set<string>()
      snapshot.docs.forEach((product) => {
        const category = product.data().category
        if (typeof category === 'string' && category.trim()) {
          names.add(category.trim())
        }
      })
      onChange([...names].sort((left, right) => left.localeCompare(right, 'es')))
    },
    (error) => {
      onError(toCatalogError(error))
    },
  )
}
