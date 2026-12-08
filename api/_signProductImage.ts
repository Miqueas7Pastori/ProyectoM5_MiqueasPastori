import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { extensionForImage, isAllowedImageType } from '../src/features/admin/imageContentTypes'

export const UPLOAD_URL_TTL_SECONDS = 60

export function publicImageUrl(bucket: string, region: string, key: string): string {
  return `https://${bucket}.s3.${region}.amazonaws.com/${key}`
}

function requiredEnv(name: string): string {
  return process.env[name]?.trim() ?? ''
}

export async function signProductImage(contentType: string): Promise<{
  uploadUrl: string
  imageUrl: string
  contentType: string
}> {
  if (!isAllowedImageType(contentType)) {
    throw new Error('Elegí una imagen JPEG, PNG, WebP o GIF.')
  }

  const region = requiredEnv('AWS_REGION')
  const bucket = requiredEnv('AWS_S3_BUCKET')
  const accessKeyId = requiredEnv('AWS_ACCESS_KEY_ID')
  const secretAccessKey = requiredEnv('AWS_SECRET_ACCESS_KEY')

  if (!region || !bucket || !accessKeyId || !secretAccessKey) {
    throw new Error('Falta la configuración de S3 en el servidor.')
  }

  const key = `products/${crypto.randomUUID()}.${extensionForImage(contentType)}`
  const client = new S3Client({
    region,
    credentials: { accessKeyId, secretAccessKey },
  })
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  })
  const uploadUrl = await getSignedUrl(client, command, { expiresIn: UPLOAD_URL_TTL_SECONDS })

  return {
    uploadUrl,
    imageUrl: publicImageUrl(bucket, region, key),
    contentType,
  }
}
