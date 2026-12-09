import { imageContentTypeError, isAllowedImageType } from '../imageContentTypes'

export class ImageUploadError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ImageUploadError'
  }
}

type CloudinarySettings = {
  cloudName: string
  uploadPreset: string
}

function cloudinarySettings(): CloudinarySettings {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim() ?? ''
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim() ?? ''
  const missing = [
    cloudName ? null : 'VITE_CLOUDINARY_CLOUD_NAME',
    uploadPreset ? null : 'VITE_CLOUDINARY_UPLOAD_PRESET',
  ].filter((name): name is string => name !== null)

  if (missing.length > 0) {
    throw new ImageUploadError(`Falta configurar Cloudinary. Completá ${missing.join(' y ')}.`)
  }

  return { cloudName, uploadPreset }
}

export async function uploadProductImage(file: File): Promise<string> {
  const typeError = imageContentTypeError(file.type)
  if (typeError) {
    throw new ImageUploadError(typeError)
  }

  if (!isAllowedImageType(file.type)) {
    throw new ImageUploadError('Elegí una imagen JPEG, PNG, WebP o GIF.')
  }

  const { cloudName, uploadPreset } = cloudinarySettings()
  const body = new FormData()
  body.append('file', file)
  body.append('upload_preset', uploadPreset)
  body.append('folder', 'products')

  let response: Response
  try {
    response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
      method: 'POST',
      body,
    })
  } catch {
    throw new ImageUploadError('No pudimos subir la imagen.')
  }

  if (!response.ok) {
    throw new ImageUploadError('No pudimos subir la imagen.')
  }

  let payload: { secure_url?: unknown }
  try {
    payload = (await response.json()) as { secure_url?: unknown }
  } catch {
    throw new ImageUploadError('No pudimos subir la imagen.')
  }

  if (typeof payload.secure_url !== 'string' || payload.secure_url.trim() === '') {
    throw new ImageUploadError('No pudimos subir la imagen.')
  }

  return payload.secure_url
}
