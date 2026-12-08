export const ALLOWED_IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
} as const

export type AllowedImageType = keyof typeof ALLOWED_IMAGE_TYPES

export function isAllowedImageType(value: string): value is AllowedImageType {
  return Object.prototype.hasOwnProperty.call(ALLOWED_IMAGE_TYPES, value)
}

export function extensionForImage(contentType: AllowedImageType): string {
  return ALLOWED_IMAGE_TYPES[contentType]
}

export function imageContentTypeError(contentType: string): string | null {
  if (isAllowedImageType(contentType)) {
    return null
  }

  return 'Elegí una imagen JPEG, PNG, WebP o GIF.'
}
