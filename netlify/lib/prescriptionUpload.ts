import { randomUUID } from 'node:crypto'
import { get, put } from '@vercel/blob'

export const MAX_PRESCRIPTION_BYTES = 4 * 1024 * 1024
export const PRESCRIPTION_TTL_DAYS = 7

export type PrescriptionBlobAccess = 'public' | 'private'

export type AllowedPrescriptionMime =
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp'
  | 'application/pdf'

type AllowedExtension = 'jpg' | 'png' | 'webp' | 'pdf'

const MIME_TO_EXT: Readonly<Record<AllowedPrescriptionMime, AllowedExtension>> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
}

const EXT_TO_MIME: Readonly<Record<AllowedExtension, AllowedPrescriptionMime>> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  pdf: 'application/pdf',
}

const PRESCRIPTION_PATH_REGEX =
  /^recetas\/\d{4}-\d{2}-\d{2}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$/i

const BASE_CORS_HEADERS: Readonly<Record<string, string>> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'X-Content-Type-Options': 'nosniff',
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...BASE_CORS_HEADERS,
      ...extraHeaders,
    },
  })
}

export function detectMimeFromMagicBytes(
  bytes: Uint8Array,
): AllowedPrescriptionMime | null {
  // JPEG: FF D8 FF
  if (
    bytes.byteLength >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return 'image/jpeg'
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.byteLength >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png'
  }

  // WebP: RIFF....WEBP
  if (
    bytes.byteLength >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp'
  }

  // PDF: %PDF-
  if (
    bytes.byteLength >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return 'application/pdf'
  }

  return null
}

export type PrescriptionValidationResult =
  | {
      ok: true
      contentType: AllowedPrescriptionMime
      extension: AllowedExtension
    }
  | {
      ok: false
      status: number
      code: 'empty_file' | 'file_too_large' | 'unsupported_file_type'
      message: string
    }

export function validatePrescriptionBytes(
  bytes: Uint8Array,
): PrescriptionValidationResult {
  if (bytes.byteLength === 0) {
    return {
      ok: false,
      status: 400,
      code: 'empty_file',
      message: 'El archivo está vacío. Selecciona una foto o PDF válido.',
    }
  }

  if (bytes.byteLength > MAX_PRESCRIPTION_BYTES) {
    return {
      ok: false,
      status: 413,
      code: 'file_too_large',
      message:
        'El archivo supera el límite de 4 MB. Comprímelo o sube una foto más liviana.',
    }
  }

  const detectedMime = detectMimeFromMagicBytes(bytes)
  if (!detectedMime) {
    return {
      ok: false,
      status: 400,
      code: 'unsupported_file_type',
      message:
        'Formato no permitido. Solo aceptamos recetas en JPG, PNG, WebP o PDF.',
    }
  }

  return {
    ok: true,
    contentType: detectedMime,
    extension: MIME_TO_EXT[detectedMime],
  }
}

export function buildPrescriptionPathname(
  extension: AllowedExtension,
  now: Date = new Date(),
  uuid: string = randomUUID(),
): string {
  const year = now.getUTCFullYear()
  const month = String(now.getUTCMonth() + 1).padStart(2, '0')
  const day = String(now.getUTCDate()).padStart(2, '0')
  return `recetas/${year}-${month}-${day}/${uuid.toLowerCase()}.${extension}`
}

export function isValidPrescriptionPathname(pathname: string): boolean {
  return PRESCRIPTION_PATH_REGEX.test(pathname)
}

function getMimeFromPathname(pathname: string): AllowedPrescriptionMime | null {
  const match = PRESCRIPTION_PATH_REGEX.exec(pathname)
  if (!match) return null
  const ext = match[1].toLowerCase() as AllowedExtension
  return EXT_TO_MIME[ext] ?? null
}

function shouldRetryWithAlternateAccess(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return /\b(private|public|access)\b/i.test(message)
}

export interface StoredBlobResult {
  url: string
  pathname: string
  access: PrescriptionBlobAccess
}

export interface RetrievedBlobResult {
  stream: ReadableStream<Uint8Array>
  contentType: string | null
}

export interface BlobStorageAdapter {
  isConfigured(): boolean
  put(
    pathname: string,
    bytes: Uint8Array,
    contentType: AllowedPrescriptionMime,
  ): Promise<StoredBlobResult>
  get(pathname: string): Promise<RetrievedBlobResult | null>
}

function createVercelBlobAdapter(): BlobStorageAdapter {
  const preferredAccess: PrescriptionBlobAccess =
    process.env.PRESCRIPTION_BLOB_ACCESS?.trim().toLowerCase() === 'private'
      ? 'private'
      : 'public'

  return {
    isConfigured() {
      return Boolean(
        process.env.BLOB_READ_WRITE_TOKEN?.trim() ||
          process.env.BLOB_STORE_ID?.trim(),
      )
    },

    async put(pathname, bytes, contentType) {
      const body = Buffer.from(bytes)
      const upload = async (access: PrescriptionBlobAccess) => {
        const result = await put(pathname, body, {
          access,
          contentType,
          addRandomSuffix: false,
          cacheControlMaxAge: 60 * 60 * 24 * PRESCRIPTION_TTL_DAYS,
          ttlDays: PRESCRIPTION_TTL_DAYS,
        })
        return {
          url: result.url,
          pathname: result.pathname,
          access,
        }
      }

      try {
        return await upload(preferredAccess)
      } catch (error) {
        if (!shouldRetryWithAlternateAccess(error)) {
          throw error
        }
        const fallbackAccess: PrescriptionBlobAccess =
          preferredAccess === 'public' ? 'private' : 'public'
        return upload(fallbackAccess)
      }
    },

    async get(pathname) {
      const result = await get(pathname, { access: 'private' })
      if (!result || result.statusCode !== 200 || !result.stream) {
        return null
      }
      return {
        stream: result.stream,
        contentType: result.blob.contentType,
      }
    },
  }
}

export async function handlePrescriptionRequest(
  request: Request,
  storage: BlobStorageAdapter = createVercelBlobAdapter(),
): Promise<Response> {
  const method = request.method.toUpperCase()

  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        ...BASE_CORS_HEADERS,
        Allow: 'GET, POST, OPTIONS',
      },
    })
  }

  if (method === 'GET') {
    if (!storage.isConfigured()) {
      return jsonResponse(
        {
          ok: false,
          configured: false,
          error: 'storage_not_configured',
          message: 'El almacenamiento en la nube aún no está activado.',
        },
        503,
      )
    }

    const url = new URL(request.url)
    const fileParam = url.searchParams.get('file')?.trim() ?? ''
    if (!isValidPrescriptionPathname(fileParam)) {
      return jsonResponse(
        {
          ok: false,
          error: 'invalid_pathname',
          message: 'Enlace de receta no válido.',
        },
        400,
      )
    }

    try {
      const blob = await storage.get(fileParam)
      if (!blob) {
        return jsonResponse(
          {
            ok: false,
            error: 'not_found',
            message: 'Receta no encontrada o expirada.',
          },
          404,
        )
      }

      const safeMime =
        getMimeFromPathname(fileParam) ??
        blob.contentType ??
        'application/octet-stream'

      return new Response(blob.stream, {
        status: 200,
        headers: {
          'Content-Type': safeMime,
          'Content-Disposition': 'inline',
          'X-Content-Type-Options': 'nosniff',
          'X-Robots-Tag': 'noindex, nofollow',
          'Cache-Control': 'private, max-age=3600',
        },
      })
    } catch (error) {
      console.error('[PrescriptionUpload] Error al obtener receta:', error)
      return jsonResponse(
        {
          ok: false,
          error: 'storage_error',
          message: 'No pudimos abrir la receta en este momento.',
        },
        502,
      )
    }
  }

  if (method !== 'POST') {
    return jsonResponse(
      {
        ok: false,
        error: 'method_not_allowed',
        message: 'Método HTTP no permitido.',
      },
      405,
      { Allow: 'GET, POST, OPTIONS' },
    )
  }

  if (!storage.isConfigured()) {
    return jsonResponse(
      {
        ok: false,
        configured: false,
        error: 'storage_not_configured',
        message: 'El almacenamiento en la nube aún no está activado.',
      },
      503,
    )
  }

  let fileField: ReturnType<FormData['get']> = null
  try {
    const formData = await request.formData()
    fileField = formData.get('file')
  } catch {
    return jsonResponse(
      {
        ok: false,
        error: 'invalid_form_data',
        message: 'No pudimos leer el archivo enviado.',
      },
      400,
    )
  }

  if (!fileField || typeof fileField === 'string') {
    return jsonResponse(
      {
        ok: false,
        error: 'missing_file',
        message: 'Adjunta una foto o PDF de tu receta médica.',
      },
      400,
    )
  }

  if (fileField.size > MAX_PRESCRIPTION_BYTES) {
    return jsonResponse(
      {
        ok: false,
        error: 'file_too_large',
        message:
          'El archivo supera el límite de 4 MB. Comprímelo o sube una foto más liviana.',
      },
      413,
    )
  }

  const bytes = new Uint8Array(await fileField.arrayBuffer())
  const validation = validatePrescriptionBytes(bytes)
  if (!validation.ok) {
    return jsonResponse(
      {
        ok: false,
        error: validation.code,
        message: validation.message,
      },
      validation.status,
    )
  }

  const pathname = buildPrescriptionPathname(validation.extension)

  try {
    const stored = await storage.put(pathname, bytes, validation.contentType)
    let viewUrl = stored.url
    if (stored.access === 'private') {
      const apiUrl = new URL('/api/prescription', request.url)
      apiUrl.searchParams.set('file', stored.pathname)
      viewUrl = apiUrl.toString()
    }

    return jsonResponse(
      {
        ok: true,
        url: viewUrl,
        pathname: stored.pathname,
        expiresInDays: PRESCRIPTION_TTL_DAYS,
      },
      201,
    )
  } catch (error) {
    console.error('[PrescriptionUpload] Error al subir receta:', error)
    return jsonResponse(
      {
        ok: false,
        error: 'upload_failed',
        message: 'No pudimos subir el archivo. Intenta nuevamente.',
      },
      502,
    )
  }
}
