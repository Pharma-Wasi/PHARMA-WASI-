export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024

export type PrescriptionUploadResponse =
  | {
      ok: true
      url: string
      expiresInDays: number
    }
  | {
      ok: false
      reason: 'not_configured' | 'network' | 'validation'
      message?: string
    }

function isPdfFile(file: File): boolean {
  return (
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  )
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('No se pudo decodificar la imagen'))
    }
    img.src = objectUrl
  })
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality)
  })
}

function renderToCanvas(
  img: HTMLImageElement,
  maxDimension: number,
  fillWhite: boolean,
): HTMLCanvasElement | null {
  const naturalWidth = img.naturalWidth || img.width
  const naturalHeight = img.naturalHeight || img.height
  if (naturalWidth <= 0 || naturalHeight <= 0) return null

  const longestSide = Math.max(naturalWidth, naturalHeight)
  const scale = longestSide > maxDimension ? maxDimension / longestSide : 1
  const width = Math.max(1, Math.round(naturalWidth * scale))
  const height = Math.max(1, Math.round(naturalHeight * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  if (fillWhite) {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
  }

  ctx.drawImage(img, 0, 0, width, height)
  return canvas
}

function buildJpegName(originalName: string): string {
  const base = originalName.replace(/\.[^.]+$/, '') || 'receta'
  return `${base}.jpg`
}

export async function preparePrescriptionFile(file: File): Promise<File> {
  if (isPdfFile(file)) {
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error(
        'El PDF supera 4 MB. Comprímelo o sube una foto clara de tu receta.',
      )
    }
    return file
  }

  if (!file.type.startsWith('image/')) {
    return file
  }

  let img: HTMLImageElement
  try {
    img = await loadImageElement(file)
  } catch {
    // Formatos que el navegador no decodifica en canvas (ej. HEIC en escritorio)
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error(
        'La imagen supera 4 MB. Intenta guardarla como JPG o tomar una foto más liviana.',
      )
    }
    return file
  }

  const longestSide = Math.max(img.naturalWidth, img.naturalHeight)
  const needsResize = longestSide > 1800 || file.size > 1.5 * 1024 * 1024
  if (!needsResize && file.size <= MAX_UPLOAD_BYTES) {
    return file
  }

  const firstCanvas = renderToCanvas(img, 1800, true)
  if (!firstCanvas) return file

  const firstBlob = await canvasToBlob(firstCanvas, 'image/jpeg', 0.84)
  if (firstBlob && firstBlob.size <= 3.8 * 1024 * 1024) {
    return new File([firstBlob], buildJpegName(file.name), {
      type: 'image/jpeg',
    })
  }

  const secondCanvas = renderToCanvas(img, 1400, true)
  if (secondCanvas) {
    const secondBlob = await canvasToBlob(secondCanvas, 'image/jpeg', 0.76)
    if (secondBlob && secondBlob.size <= MAX_UPLOAD_BYTES) {
      return new File([secondBlob], buildJpegName(file.name), {
        type: 'image/jpeg',
      })
    }
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(
      'La foto sigue superando 4 MB. Acerca la cámara o baja la resolución e intenta de nuevo.',
    )
  }

  return file
}

export async function uploadPrescriptionFile(
  file: File,
): Promise<PrescriptionUploadResponse> {
  const formData = new FormData()
  formData.append('file', file)

  let response: Response
  try {
    response = await fetch('/api/prescription', {
      method: 'POST',
      body: formData,
    })
  } catch {
    return {
      ok: false,
      reason: 'network',
      message: 'No pudimos conectar con el servidor para subir tu archivo.',
    }
  }

  let data: Record<string, unknown> | null = null
  try {
    data = (await response.json()) as Record<string, unknown>
  } catch {
    data = null
  }

  if (response.ok && data?.ok === true && typeof data.url === 'string') {
    return {
      ok: true,
      url: data.url,
      expiresInDays:
        typeof data.expiresInDays === 'number' ? data.expiresInDays : 7,
    }
  }

  if (response.status === 503 || data?.configured === false) {
    return {
      ok: false,
      reason: 'not_configured',
      message:
        typeof data?.message === 'string'
          ? data.message
          : 'El almacenamiento en la nube aún no está activado.',
    }
  }

  if (response.status === 400 || response.status === 413) {
    return {
      ok: false,
      reason: 'validation',
      message:
        typeof data?.message === 'string'
          ? data.message
          : 'Formato o tamaño de archivo no válido.',
    }
  }

  return {
    ok: false,
    reason: 'network',
    message:
      typeof data?.message === 'string'
        ? data.message
        : 'No pudimos subir el archivo en este momento.',
  }
}

export async function copyImageToClipboard(file: File): Promise<boolean> {
  if (
    !file.type.startsWith('image/') ||
    typeof navigator === 'undefined' ||
    !navigator.clipboard?.write ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false
  }

  try {
    const img = await loadImageElement(file)
    const canvas = renderToCanvas(img, 1800, true)
    if (!canvas) return false
    const pngBlob = await canvasToBlob(canvas, 'image/png')
    if (!pngBlob) return false

    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': pngBlob }),
    ])
    return true
  } catch {
    return false
  }
}

export function canShareFileNatively(file: File | null): boolean {
  if (!file || typeof navigator === 'undefined') return false
  if (typeof navigator.share !== 'function') return false
  if (typeof navigator.canShare !== 'function') return false

  try {
    return navigator.canShare({ files: [file] })
  } catch {
    return false
  }
}

export async function sharePrescriptionNatively(
  file: File,
  text: string,
): Promise<boolean> {
  if (!canShareFileNatively(file)) return false
  try {
    await navigator.share({
      files: [file],
      title: 'Receta médica - Pharma-Wasi',
      text,
    })
    return true
  } catch {
    return false
  }
}
