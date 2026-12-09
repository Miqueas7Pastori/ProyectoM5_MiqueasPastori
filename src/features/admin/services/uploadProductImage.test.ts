import { FirebaseError } from 'firebase/app'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { uploadProductImage } from './uploadProductImage'

const storage = vi.hoisted(() => ({
  uploadBytes: vi.fn(),
  getDownloadURL: vi.fn(),
}))

vi.mock('firebase/storage', () => ({
  ref: (_bucket: unknown, path: string) => ({ path }),
  uploadBytes: (...args: unknown[]) => storage.uploadBytes(...args),
  getDownloadURL: (...args: unknown[]) => storage.getDownloadURL(...args),
}))

vi.mock('../../../lib/firebase', () => ({
  getFirebaseStorage: () => ({ kind: 'storage' }),
}))

describe('uploadProductImage', () => {
  beforeEach(() => {
    storage.uploadBytes.mockReset()
    storage.getDownloadURL.mockReset()
  })

  it('rechaza un tipo que no es imagen sin subir nada', async () => {
    const file = new File(['nota'], 'nota.txt', { type: 'text/plain' })

    await expect(uploadProductImage(file)).rejects.toThrow('Elegí una imagen JPEG, PNG, WebP o GIF.')
    expect(storage.uploadBytes).not.toHaveBeenCalled()
  })

  it('avisa si Storage rechaza la sesión o las reglas', async () => {
    storage.uploadBytes.mockRejectedValue(new FirebaseError('storage/unauthorized', 'denied'))
    const file = new File(['foto'], 'mate.png', { type: 'image/png' })

    await expect(uploadProductImage(file)).rejects.toThrow(
      'No pudimos subir la imagen. Publicá storage.rules e iniciá sesión.',
    )
    expect(storage.getDownloadURL).not.toHaveBeenCalled()
  })

  it('avisa si la subida falla por otro motivo', async () => {
    storage.uploadBytes.mockRejectedValue(new Error('network'))
    const file = new File(['foto'], 'mate.png', { type: 'image/png' })

    await expect(uploadProductImage(file)).rejects.toThrow('No pudimos subir la imagen.')
  })

  it('guarda la imagen en products y devuelve la URL de descarga', async () => {
    const imageUrl = 'https://firebasestorage.googleapis.com/v0/b/patagonix/o/products%2Fmate.png?alt=media'
    storage.uploadBytes.mockResolvedValue(undefined)
    storage.getDownloadURL.mockResolvedValue(imageUrl)
    const file = new File(['foto'], 'mate.png', { type: 'image/png' })

    await expect(uploadProductImage(file)).resolves.toBe(imageUrl)

    const [storageRef, body, metadata] = storage.uploadBytes.mock.calls[0]
    expect(storageRef.path).toMatch(/^products\/.+\.png$/)
    expect(body).toBe(file)
    expect(metadata).toEqual({ contentType: 'image/png' })
    expect(storage.getDownloadURL).toHaveBeenCalledWith(storageRef)
  })
})
