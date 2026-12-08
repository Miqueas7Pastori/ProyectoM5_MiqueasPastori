import { signProductImage } from './_signProductImage'

type UploadRequest = {
  method?: string
  body?: unknown
}

type UploadResponse = {
  status: (code: number) => UploadResponse
  json: (body: unknown) => void
}

function contentTypeOf(body: unknown): string {
  if (!body || typeof body !== 'object' || !('contentType' in body)) {
    return ''
  }

  const contentType = body.contentType
  return typeof contentType === 'string' ? contentType : ''
}

export default async function handler(req: UploadRequest, res: UploadResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido.' })
    return
  }

  try {
    const signed = await signProductImage(contentTypeOf(req.body))
    res.status(200).json(signed)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No pudimos preparar la subida.'
    const status = message.startsWith('Elegí una imagen') ? 400 : 500
    res.status(status).json({ error: message })
  }
}
