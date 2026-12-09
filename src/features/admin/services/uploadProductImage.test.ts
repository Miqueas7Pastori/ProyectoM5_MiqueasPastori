import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { uploadProductImage } from './uploadProductImage'

const fetchMock = vi.fn()

function jsonResponse(body: unknown, ok = true): Response {
  return {
    ok,
    json: async () => body,
  } as Response
}

describe('uploadProductImage', () => {
  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    vi.stubEnv('VITE_CLOUDINARY_CLOUD_NAME', 'demo-cloud')
    vi.stubEnv('VITE_CLOUDINARY_UPLOAD_PRESET', 'patagonix_productos')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('rechaza un tipo que no es imagen sin subir nada', async () => {
    const file = new File(['nota'], 'nota.txt', { type: 'text/plain' })

    await expect(uploadProductImage(file)).rejects.toThrow('Elegí una imagen JPEG, PNG, WebP o GIF.')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('avisa si faltan las variables de Cloudinary y no llama a la API', async () => {
    vi.stubEnv('VITE_CLOUDINARY_CLOUD_NAME', '')
    vi.stubEnv('VITE_CLOUDINARY_UPLOAD_PRESET', ' ')
    const file = new File(['foto'], 'mate.png', { type: 'image/png' })

    await expect(uploadProductImage(file)).rejects.toThrow(
      'Falta configurar Cloudinary. Completá VITE_CLOUDINARY_CLOUD_NAME y VITE_CLOUDINARY_UPLOAD_PRESET.',
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('avisa si Cloudinary rechaza la subida', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: { message: 'Invalid preset' } }, false))
    const file = new File(['foto'], 'mate.png', { type: 'image/png' })

    await expect(uploadProductImage(file)).rejects.toThrow('No pudimos subir la imagen.')
  })

  it('avisa si la respuesta no trae secure_url', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ public_id: 'products/mate' }))
    const file = new File(['foto'], 'mate.png', { type: 'image/png' })

    await expect(uploadProductImage(file)).rejects.toThrow('No pudimos subir la imagen.')
  })

  it('avisa si la red falla', async () => {
    fetchMock.mockRejectedValue(new Error('network'))
    const file = new File(['foto'], 'mate.png', { type: 'image/png' })

    await expect(uploadProductImage(file)).rejects.toThrow('No pudimos subir la imagen.')
  })

  it('sube el archivo con el preset y guarda secure_url', async () => {
    const imageUrl = 'https://res.cloudinary.com/demo-cloud/image/upload/v1/products/mate.png'
    fetchMock.mockResolvedValue(jsonResponse({ secure_url: imageUrl }))
    const file = new File(['foto'], 'mate.png', { type: 'image/png' })

    await expect(uploadProductImage(file)).resolves.toBe(imageUrl)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://api.cloudinary.com/v1_1/demo-cloud/image/upload')
    expect(init.method).toBe('POST')
    const body = init.body as FormData
    expect(body.get('file')).toBe(file)
    expect(body.get('upload_preset')).toBe('patagonix_productos')
    expect(body.get('folder')).toBe('products')
    expect(body.get('api_secret')).toBeNull()
  })
})
