import { imageContentTypeError } from '../imageContentTypes'

export class ImageUploadError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ImageUploadError'
  }
}

type SignedUpload = {
  uploadUrl: string
  imageUrl: string
  contentType: string
}

function isSignedUpload(value: unknown): value is SignedUpload {
  if (!value || typeof value !== 'object') {
    return false
  }

  const payload = value as Record<string, unknown>
  return (
    typeof payload.uploadUrl === 'string' &&
    typeof payload.imageUrl === 'string' &&
    typeof payload.contentType === 'string'
  )
}

export async function uploadProductImage(file: File): Promise<string> {
  const typeError = imageContentTypeError(file.type)
  if (typeError) {
    throw new ImageUploadError(typeError)
  }

  let prepared: Response
  try {
    prepared = await fetch('/api/upload-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentType: file.type }),
    })
  } catch {
    throw new ImageUploadError('No pudimos preparar la subida.')
  }

  if (!prepared.ok) {
    throw new ImageUploadError('No pudimos preparar la subida.')
  }

  let payload: unknown
  try {
    payload = await prepared.json()
  } catch {
    throw new ImageUploadError('No pudimos preparar la subida.')
  }

  if (!isSignedUpload(payload)) {
    throw new ImageUploadError('No pudimos preparar la subida.')
  }

  let uploaded: Response
  try {
    uploaded = await fetch(payload.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': payload.contentType },
      body: file,
    })
  } catch {
    throw new ImageUploadError('No pudimos subir la imagen.')
  }

  if (!uploaded.ok) {
    throw new ImageUploadError('No pudimos subir la imagen.')
  }

  return payload.imageUrl
}
