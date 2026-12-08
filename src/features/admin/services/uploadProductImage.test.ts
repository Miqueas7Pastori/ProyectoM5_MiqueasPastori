import { beforeEach, describe, expect, it, vi } from 'vitest'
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
  })

  it('rechaza un tipo que no es imagen sin llamar a la function', async () => {
    const file = new File(['nota'], 'nota.txt', { type: 'text/plain' })

    await expect(uploadProductImage(file)).rejects.toThrow('Elegí una imagen JPEG, PNG, WebP o GIF.')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('avisa si la function falla y no hace el PUT', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ error: 'no' }, false))
    const file = new File(['foto'], 'mate.png', { type: 'image/png' })

    await expect(uploadProductImage(file)).rejects.toThrow('No pudimos preparar la subida.')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('/api/upload-url')
  })

  it('avisa si el PUT a S3 falla', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          uploadUrl: 'https://s3.example/signed',
          imageUrl: 'https://patagonix.s3.sa-east-1.amazonaws.com/products/mate.png',
          contentType: 'image/png',
        }),
      )
      .mockResolvedValueOnce(jsonResponse({}, false))
    const file = new File(['foto'], 'mate.png', { type: 'image/png' })

    await expect(uploadProductImage(file)).rejects.toThrow('No pudimos subir la imagen.')
    expect(fetchMock.mock.calls[1][0]).toBe('https://s3.example/signed')
    expect(fetchMock.mock.calls[1][1]).toMatchObject({
      method: 'PUT',
      headers: { 'Content-Type': 'image/png' },
      body: file,
    })
  })

  it('devuelve el imageUrl público cuando el PUT sale bien', async () => {
    const imageUrl = 'https://patagonix.s3.sa-east-1.amazonaws.com/products/mate.png'
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          uploadUrl: 'https://s3.example/signed',
          imageUrl,
          contentType: 'image/png',
        }),
      )
      .mockResolvedValueOnce(jsonResponse({}))
    const file = new File(['foto'], 'mate.png', { type: 'image/png' })

    await expect(uploadProductImage(file)).resolves.toBe(imageUrl)
  })
})
