import {
  DEFAULT_CONTADO_PRICE_TYPE_ID,
  DEFAULT_SUCURSAL_ID,
  extractSafeRawPricingSnapshot,
  mapControlFacilitoCatalog,
} from '../lib/controlFacilitoMapper.js'
import type {
  ControlFacilitoCategoryRaw,
  ControlFacilitoInventoryRaw,
  ControlFacilitoPaginatedResponse,
  ControlFacilitoProductRaw,
  MappedCategory,
  MappedProduct,
} from '../lib/controlFacilitoMapper.js'

const DEFAULT_BASE_URL = 'https://www.controlfacilito.com/API_REST/api/v1'
const PAGE_LIMIT = 200
const MAX_PAGES = 25
const REQUEST_TIMEOUT_MS = 10_000

const BASE_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
} as const

type RequestedResource = 'catalog' | 'products' | 'categories'

interface FunctionPayload {
  products: MappedProduct[]
  categories: MappedCategory[]
  degraded?: boolean
  error?: string
  debug?: {
    priceChannel?: string
    sucursalId?: string
    priceTypeId?: string
    empresa?: Record<string, unknown> | null
    categoryBreakdown?: Record<string, number>
    zeroPriceCount?: number
    firstZeroPriceRaw?: Record<string, unknown> | null
    sampleRawProducts?: Array<Record<string, unknown>>
    sampleRawCategories?: ControlFacilitoCategoryRaw[]
  }
  meta: {
    source: 'control-facilito'
    resource: RequestedResource
    syncedAt: string
    productCount: number
    categoryCount: number
  }
}

function jsonResponse(
  body: FunctionPayload | { error: string },
  status: number,
  cacheControl = 'no-store',
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...BASE_HEADERS,
      'Cache-Control': cacheControl,
    },
  })
}

function normalizeBaseUrl(raw?: string): string {
  const value = raw?.trim() || DEFAULT_BASE_URL
  return value.replace(/\/+$/, '')
}

function parseResource(url: URL): RequestedResource {
  const raw = url.searchParams.get('resource')?.trim().toLowerCase()
  if (raw === 'products' || raw === 'categories') return raw
  return 'catalog'
}

function sanitizeProductForDebug(
  item: ControlFacilitoProductRaw,
): Record<string, unknown> {
  const copy: Record<string, unknown> = {
    ...(item as unknown as Record<string, unknown>),
  }
  delete copy.costo
  delete copy.costo_unitario
  delete copy.costo_unit
  return copy
}

function sanitizeErrorMessage(error: unknown, apiKey: string): string {
  const message =
    error instanceof Error ? `${error.name}: ${error.message}` : String(error)
  return apiKey ? message.replaceAll(apiKey, '[REDACTED]') : message
}

async function fetchControlFacilitoJson<T>(
  url: string,
  apiKey: string,
): Promise<T> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'X-CF-Api-Key': apiKey,
        Accept: 'application/json',
      },
      signal: controller.signal,
    })

    if (!response.ok) {
      const responseText = await response.text().catch(() => '')
      throw new Error(
        `HTTP ${response.status} en Control Facilito -> ${responseText.slice(0, 200)}`,
      )
    }

    return (await response.json()) as T
  } finally {
    clearTimeout(timeoutId)
  }
}

async function fetchPaginated<T>(
  baseUrl: string,
  path: string,
  apiKey: string,
  extraQuery: Record<string, string> = {},
): Promise<T[]> {
  const results: T[] = []
  let cursor: string | null = null

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const params = new URLSearchParams({
      limite: String(PAGE_LIMIT),
      ...extraQuery,
    })
    if (cursor) {
      params.set('desde', cursor)
    }

    const payload = await fetchControlFacilitoJson<
      ControlFacilitoPaginatedResponse<T>
    >(`${baseUrl}${path}?${params.toString()}`, apiKey)

    const items = Array.isArray(payload?.datos) ? payload.datos : []
    results.push(...items)

    const hasMore = Boolean(payload?.paginacion?.hay_mas)
    const nextCursor =
      typeof payload?.paginacion?.siguiente === 'string' &&
      payload.paginacion.siguiente.trim()
        ? payload.paginacion.siguiente.trim()
        : null

    if (!hasMore || !nextCursor || nextCursor === cursor) {
      break
    }
    cursor = nextCursor
  }

  return results
}

export async function handleControlFacilitoRequest(
  request: Request,
): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    })
  }

  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Método no permitido. Usa GET.' }, 405)
  }

  const url = new URL(request.url)
  const resource = parseResource(url)
  const syncedAt = new Date().toISOString()

  const apiKey =
    process.env.CONTROL_FACILITO_API_KEY?.trim() ||
    process.env.CONTROLFACILITOAPI?.trim() ||
    ''

  if (!apiKey) {
    return jsonResponse(
      {
        products: [],
        categories: [],
        degraded: true,
        meta: {
          source: 'control-facilito',
          resource,
          syncedAt,
          productCount: 0,
          categoryCount: 0,
        },
      },
      503,
    )
  }

  const baseUrl = normalizeBaseUrl(process.env.CONTROL_FACILITO_BASE_URL)
  const almacenId = process.env.CONTROL_FACILITO_ALMACEN_ID?.trim() || undefined
  const sucursalId =
    process.env.CONTROL_FACILITO_SUCURSAL_ID?.trim() || DEFAULT_SUCURSAL_ID
  const priceTypeId =
    process.env.CONTROL_FACILITO_TIPO_PRECIO_ID?.trim() ||
    DEFAULT_CONTADO_PRICE_TYPE_ID
  const priceChannel =
    process.env.CONTROL_FACILITO_PRICE_CHANNEL?.trim() || 'precio_menor'
  const isDebug = url.searchParams.get('debug') === '1'

  try {
    const categoriesPromise = fetchPaginated<ControlFacilitoCategoryRaw>(
      baseUrl,
      '/categorias',
      apiKey,
    )

    if (resource === 'categories') {
      const categoriesRaw = await categoriesPromise
      const { categories } = mapControlFacilitoCatalog({
        productsRaw: [],
        categoriesRaw,
        inventoryRaw: [],
        almacenId,
        sucursalId,
        priceTypeId,
        priceChannel,
        debug: isDebug,
      })

      return jsonResponse(
        {
          products: [],
          categories,
          meta: {
            source: 'control-facilito',
            resource,
            syncedAt,
            productCount: 0,
            categoryCount: categories.length,
          },
        },
        200,
        'public, max-age=60, s-maxage=120, stale-while-revalidate=300',
      )
    }

    const inventoryQuery: Record<string, string> = { con_stock: 'true' }
    if (almacenId) {
      inventoryQuery.id_almacen = almacenId
    }

    const empresaPromise = isDebug
      ? fetchControlFacilitoJson<{ datos?: Record<string, unknown> | null }>(
          `${baseUrl}/empresa`,
          apiKey,
        )
          .then((res) => (res?.datos && typeof res.datos === 'object' ? res.datos : null))
          .catch(() => null)
      : Promise.resolve(null)

    const [categoriesRaw, productsRaw, inventoryRaw, empresa] = await Promise.all([
      categoriesPromise,
      fetchPaginated<ControlFacilitoProductRaw>(baseUrl, '/productos', apiKey),
      fetchPaginated<ControlFacilitoInventoryRaw>(
        baseUrl,
        '/inventario',
        apiKey,
        inventoryQuery,
      ).catch(() => [] as ControlFacilitoInventoryRaw[]),
      empresaPromise,
    ])

    const { products, categories } = mapControlFacilitoCatalog({
      productsRaw,
      categoriesRaw,
      inventoryRaw,
      almacenId,
      sucursalId,
      priceTypeId,
      priceChannel,
      debug: isDebug,
    })

    let debugPayload: FunctionPayload['debug'] | undefined
    if (isDebug) {
      let zeroPriceCount = 0
      let firstZeroPriceRaw: Record<string, unknown> | null = null
      const categoryBreakdown: Record<string, number> = {}
      const productById = new Map<string, ControlFacilitoProductRaw>()
      for (const rawItem of productsRaw) {
        const key = String(rawItem.id ?? rawItem.codigo ?? '').trim()
        if (key) productById.set(key, rawItem)
      }

      for (const mapped of products) {
        categoryBreakdown[mapped.category] =
          (categoryBreakdown[mapped.category] ?? 0) + 1
        if (mapped.price === 0) {
          zeroPriceCount += 1
          if (!firstZeroPriceRaw) {
            const rawMatch = productById.get(mapped.id)
            if (rawMatch) {
              firstZeroPriceRaw = extractSafeRawPricingSnapshot(rawMatch)
            }
          }
        }
      }

      debugPayload = {
        priceChannel,
        sucursalId,
        priceTypeId,
        empresa,
        categoryBreakdown,
        zeroPriceCount,
        firstZeroPriceRaw,
        sampleRawProducts: productsRaw.slice(0, 3).map(sanitizeProductForDebug),
        sampleRawCategories: categoriesRaw.slice(0, 10),
      }
    }

    return jsonResponse(
      {
        products,
        categories: resource === 'products' ? [] : categories,
        ...(debugPayload ? { debug: debugPayload } : {}),
        meta: {
          source: 'control-facilito',
          resource,
          syncedAt,
          productCount: products.length,
          categoryCount: resource === 'products' ? 0 : categories.length,
        },
      },
      200,
      isDebug
        ? 'no-store'
        : 'public, max-age=60, s-maxage=120, stale-while-revalidate=300',
    )
  } catch (error) {
    console.error(
      '[ControlFacilito] Error al consultar catálogo:',
      sanitizeErrorMessage(error, apiKey),
    )

    return jsonResponse(
      {
        products: [],
        categories: [],
        degraded: true,
        meta: {
          source: 'control-facilito',
          resource,
          syncedAt,
          productCount: 0,
          categoryCount: 0,
        },
      },
      502,
    )
  }
}

export default handleControlFacilitoRequest
