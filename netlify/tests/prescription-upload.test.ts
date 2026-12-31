import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  MAX_PRESCRIPTION_BYTES,
  buildPrescriptionPathname,
  detectMimeFromMagicBytes,
  handlePrescriptionRequest,
  isValidPrescriptionPathname,
  validatePrescriptionBytes,
} from '../lib/prescriptionUpload.ts'
import type { BlobStorageAdapter } from '../lib/prescriptionUpload.ts'

const SAMPLE_JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10])
const SAMPLE_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00,
])
const SAMPLE_WEBP = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
])
const SAMPLE_PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e])
const SAMPLE_HTML = new TextEncoder().encode('<script>alert(1)</script>')

function makeUploadRequest(
  bytes: Uint8Array,
  filename = 'receta.jpg',
  type = 'image/jpeg',
): Request {
  const form = new FormData()
  const arrayCopy = new Uint8Array(bytes.byteLength)
  arrayCopy.set(bytes)
  form.append('file', new File([arrayCopy], filename, { type }))
  return new Request('https://pharma-wasi.vercel.app/api/prescription', {
    method: 'POST',
    body: form,
  })
}

describe('prescriptionUpload helpers', () => {
  it('detecta MIME real por magic bytes y rechaza HTML/texto disfrazado', () => {
    assert.equal(detectMimeFromMagicBytes(SAMPLE_JPEG), 'image/jpeg')
    assert.equal(detectMimeFromMagicBytes(SAMPLE_PNG), 'image/png')
    assert.equal(detectMimeFromMagicBytes(SAMPLE_WEBP), 'image/webp')
    assert.equal(detectMimeFromMagicBytes(SAMPLE_PDF), 'application/pdf')
    assert.equal(detectMimeFromMagicBytes(SAMPLE_HTML), null)
  })

  it('valida archivo vacío, > 4 MB y formato no permitido', () => {
    const empty = validatePrescriptionBytes(new Uint8Array())
    assert.equal(empty.ok, false)
    if (!empty.ok) assert.equal(empty.status, 400)

    const huge = new Uint8Array(MAX_PRESCRIPTION_BYTES + 1)
    huge.set(SAMPLE_JPEG)
    const tooLarge = validatePrescriptionBytes(huge)
    assert.equal(tooLarge.ok, false)
    if (!tooLarge.ok) assert.equal(tooLarge.status, 413)

    const fakeJpg = validatePrescriptionBytes(SAMPLE_HTML)
    assert.equal(fakeJpg.ok, false)
    if (!fakeJpg.ok) assert.equal(fakeJpg.code, 'unsupported_file_type')

    const valid = validatePrescriptionBytes(SAMPLE_PDF)
    assert.equal(valid.ok, true)
    if (valid.ok) {
      assert.equal(valid.contentType, 'application/pdf')
      assert.equal(valid.extension, 'pdf')
    }
  })

  it('genera y valida pathnames estrictos bloqueando path traversal', () => {
    const path = buildPrescriptionPathname(
      'jpg',
      new Date('2026-12-30T12:00:00Z'),
      '123e4567-e89b-12d3-a456-426614174000',
    )
    assert.equal(
      path,
      'recetas/2026-12-30/123e4567-e89b-12d3-a456-426614174000.jpg',
    )
    assert.equal(isValidPrescriptionPathname(path), true)
    assert.equal(isValidPrescriptionPathname('../../etc/passwd'), false)
    assert.equal(
      isValidPrescriptionPathname(
        'otros/2026-12-30/123e4567-e89b-12d3-a456-426614174000.jpg',
      ),
      false,
    )
    assert.equal(
      isValidPrescriptionPathname(
        'recetas/2026-12-30/123e4567-e89b-12d3-a456-426614174000.html',
      ),
      false,
    )
  })
})

describe('handlePrescriptionRequest', () => {
  it('devuelve 503 con configured: false cuando Vercel Blob no está configurado', async () => {
    const adapter: BlobStorageAdapter = {
      isConfigured: () => false,
      put: async () => {
        throw new Error('should not be called')
      },
      get: async () => null,
    }
    const res = await handlePrescriptionRequest(
      makeUploadRequest(SAMPLE_JPEG),
      adapter,
    )
    assert.equal(res.status, 503)
    const json = (await res.json()) as Record<string, unknown>
    assert.equal(json.ok, false)
    assert.equal(json.configured, false)
  })

  it('sube imagen válida en modo public y devuelve 201 con URL directa', async () => {
    let savedMime = ''
    const adapter: BlobStorageAdapter = {
      isConfigured: () => true,
      put: async (pathname, _bytes, contentType) => {
        savedMime = contentType
        return {
          url: `https://demo.public.blob.vercel-storage.com/${pathname}`,
          pathname,
          access: 'public',
        }
      },
      get: async () => null,
    }

    const res = await handlePrescriptionRequest(
      makeUploadRequest(SAMPLE_JPEG, 'mi-receta.jpg', 'image/jpeg'),
      adapter,
    )
    assert.equal(res.status, 201)
    assert.equal(savedMime, 'image/jpeg')
    const json = (await res.json()) as Record<string, unknown>
    assert.equal(json.ok, true)
    assert.equal(json.expiresInDays, 7)
    assert.match(
      String(json.url),
      /^https:\/\/demo\.public\.blob\.vercel-storage\.com\/recetas\/\d{4}-\d{2}-\d{2}\/.+\.jpg$/,
    )
  })

  it('construye URL /api/prescription?file=... cuando el store es private', async () => {
    const adapter: BlobStorageAdapter = {
      isConfigured: () => true,
      put: async (pathname) => ({
        url: `https://demo.private.blob.vercel-storage.com/${pathname}`,
        pathname,
        access: 'private',
      }),
      get: async () => null,
    }

    const res = await handlePrescriptionRequest(
      makeUploadRequest(SAMPLE_PNG, 'receta.png', 'image/png'),
      adapter,
    )
    assert.equal(res.status, 201)
    const json = (await res.json()) as Record<string, unknown>
    assert.equal(json.ok, true)
    assert.match(
      String(json.url),
      /^https:\/\/pharma-wasi\.vercel\.app\/api\/prescription\?file=recetas%2F/,
    )
  })

  it('sirve archivo privado por GET con headers seguros, bloquea traversal y devuelve 404 si no existe', async () => {
    const validPath =
      'recetas/2026-12-30/123e4567-e89b-12d3-a456-426614174000.pdf'
    const adapter: BlobStorageAdapter = {
      isConfigured: () => true,
      put: async () => {
        throw new Error('unused')
      },
      get: async (pathname) => {
        if (pathname !== validPath) return null
        return {
          stream: new ReadableStream<Uint8Array>({
            start(controller) {
              controller.enqueue(SAMPLE_PDF)
              controller.close()
            },
          }),
          contentType: 'application/pdf',
        }
      },
    }

    const okRes = await handlePrescriptionRequest(
      new Request(
        `https://pharma-wasi.vercel.app/api/prescription?file=${encodeURIComponent(validPath)}`,
      ),
      adapter,
    )
    assert.equal(okRes.status, 200)
    assert.equal(okRes.headers.get('Content-Type'), 'application/pdf')
    assert.equal(okRes.headers.get('X-Content-Type-Options'), 'nosniff')
    assert.equal(okRes.headers.get('X-Robots-Tag'), 'noindex, nofollow')
    assert.deepEqual(new Uint8Array(await okRes.arrayBuffer()), SAMPLE_PDF)

    const badRes = await handlePrescriptionRequest(
      new Request(
        'https://pharma-wasi.vercel.app/api/prescription?file=..%2F..%2Fetc%2Fpasswd',
      ),
      adapter,
    )
    assert.equal(badRes.status, 400)

    const missingRes = await handlePrescriptionRequest(
      new Request(
        'https://pharma-wasi.vercel.app/api/prescription?file=recetas%2F2026-12-30%2F123e4567-e89b-12d3-a456-426614174001.pdf',
      ),
      adapter,
    )
    assert.equal(missingRes.status, 404)
  })

  it('rechaza archivos falsificados en POST y métodos no permitidos con 405', async () => {
    const adapter: BlobStorageAdapter = {
      isConfigured: () => true,
      put: async () => {
        throw new Error('should not upload')
      },
      get: async () => null,
    }

    const fakeRes = await handlePrescriptionRequest(
      makeUploadRequest(SAMPLE_HTML, 'evil.jpg', 'image/jpeg'),
      adapter,
    )
    assert.equal(fakeRes.status, 400)

    const methodRes = await handlePrescriptionRequest(
      new Request('https://pharma-wasi.vercel.app/api/prescription', {
        method: 'DELETE',
      }),
      adapter,
    )
    assert.equal(methodRes.status, 405)
  })
})
