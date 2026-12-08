import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import handler from './upload-url'
import { signProductImage, UPLOAD_URL_TTL_SECONDS } from './_signProductImage'

const signed = vi.hoisted(() => ({
  getSignedUrl: vi.fn(),
  clientConfig: null as unknown,
}))

vi.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: (...args: unknown[]) => signed.getSignedUrl(...args),
}))

vi.mock('@aws-sdk/client-s3', async () => {
  const actual = await vi.importActual<typeof import('@aws-sdk/client-s3')>('@aws-sdk/client-s3')
  return {
    ...actual,
    S3Client: class {
      constructor(config: unknown) {
        signed.clientConfig = config
      }
    },
  }
})

const secret = 'server-secret-test'

function fakeResponse() {
  const state = { statusCode: 0, body: null as unknown }
  return {
    state,
    status(code: number) {
      state.statusCode = code
      return this
    },
    json(body: unknown) {
      state.body = body
    },
  }
}

describe('signProductImage', () => {
  beforeEach(() => {
    signed.getSignedUrl.mockReset()
    signed.clientConfig = null
    process.env.AWS_REGION = 'sa-east-1'
    process.env.AWS_S3_BUCKET = 'patagonix'
    process.env.AWS_ACCESS_KEY_ID = 'AKIA_TEST'
    process.env.AWS_SECRET_ACCESS_KEY = secret
    signed.getSignedUrl.mockImplementation(async (_client: unknown, command: { input: { Key: string } }) => {
      return `https://signed.example/${command.input.Key}`
    })
  })

  afterEach(() => {
    delete process.env.AWS_REGION
    delete process.env.AWS_S3_BUCKET
    delete process.env.AWS_ACCESS_KEY_ID
    delete process.env.AWS_SECRET_ACCESS_KEY
  })

  it('firma un PUT corto solo para una imagen y no devuelve el secret', async () => {
    const signedUpload = await signProductImage('image/png')

    expect(signedUpload.contentType).toBe('image/png')
    expect(signedUpload.uploadUrl).toMatch(/^https:\/\/signed\.example\/products\/.+\.png$/)
    expect(signedUpload.imageUrl).toMatch(
      /^https:\/\/patagonix\.s3\.sa-east-1\.amazonaws\.com\/products\/.+\.png$/,
    )
    expect(JSON.stringify(signedUpload)).not.toContain(secret)
    expect(signed.getSignedUrl).toHaveBeenCalledWith(expect.anything(), expect.anything(), {
      expiresIn: UPLOAD_URL_TTL_SECONDS,
    })
    expect(signed.clientConfig).toMatchObject({
      region: 'sa-east-1',
      credentials: { accessKeyId: 'AKIA_TEST', secretAccessKey: secret },
    })
    const command = signed.getSignedUrl.mock.calls[0][1] as { input: { ContentType: string; Bucket: string } }
    expect(command.input.ContentType).toBe('image/png')
    expect(command.input.Bucket).toBe('patagonix')
  })

  it('rechaza lo que no es imagen y no firma', async () => {
    await expect(signProductImage('image/svg+xml')).rejects.toThrow('Elegí una imagen JPEG, PNG, WebP o GIF.')
    expect(signed.getSignedUrl).not.toHaveBeenCalled()
  })

  it('no firma si falta el secret', async () => {
    delete process.env.AWS_SECRET_ACCESS_KEY

    await expect(signProductImage('image/jpeg')).rejects.toThrow('Falta la configuración de S3 en el servidor.')
    expect(signed.getSignedUrl).not.toHaveBeenCalled()
  })

  it('la function responde la URL y esconde el secret', async () => {
    const response = fakeResponse()

    await handler({ method: 'POST', body: { contentType: 'image/webp' } }, response)

    expect(response.state.statusCode).toBe(200)
    expect(JSON.stringify(response.state.body)).not.toContain(secret)
    expect(response.state.body).toMatchObject({ contentType: 'image/webp' })
  })

  it('la function responde 400 si el tipo no sirve', async () => {
    const response = fakeResponse()

    await handler({ method: 'POST', body: { contentType: 'text/plain' } }, response)

    expect(response.state.statusCode).toBe(400)
    expect(response.state.body).toEqual({ error: 'Elegí una imagen JPEG, PNG, WebP o GIF.' })
  })
})
