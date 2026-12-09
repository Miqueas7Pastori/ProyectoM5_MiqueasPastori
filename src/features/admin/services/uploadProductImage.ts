import { FirebaseError } from 'firebase/app'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { getFirebaseStorage } from '../../../lib/firebase'
import { extensionForImage, imageContentTypeError, isAllowedImageType } from '../imageContentTypes'

export class ImageUploadError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ImageUploadError'
  }
}

export async function uploadProductImage(file: File): Promise<string> {
  const typeError = imageContentTypeError(file.type)
  if (typeError) {
    throw new ImageUploadError(typeError)
  }

  if (!isAllowedImageType(file.type)) {
    throw new ImageUploadError('Elegí una imagen JPEG, PNG, WebP o GIF.')
  }

  const objectPath = `products/${crypto.randomUUID()}.${extensionForImage(file.type)}`
  const storageRef = ref(getFirebaseStorage(), objectPath)

  try {
    await uploadBytes(storageRef, file, { contentType: file.type })
    return await getDownloadURL(storageRef)
  } catch (error) {
    if (error instanceof FirebaseError && error.code === 'storage/unauthorized') {
      throw new ImageUploadError('No pudimos subir la imagen. Publicá storage.rules e iniciá sesión.')
    }

    throw new ImageUploadError('No pudimos subir la imagen.')
  }
}
