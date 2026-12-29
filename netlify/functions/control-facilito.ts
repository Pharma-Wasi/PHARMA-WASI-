import { mapControlFacilitoCatalog } from '../lib/controlFacilitoMapper.js'
import type {
  ControlFacilitoCategoryRaw,
  ControlFacilitoInventoryRaw,
  ControlFacilitoPaginatedResponse,
  ControlFacilitoProductRaw,
  MappedCategory,
  MappedProduct,
} from '../lib/controlFacilitoMapper.js'

// Pega tu clave real de Control Facilito entre las comillas simples:
const HARDCODED_API_KEY = 'cf_live_ChNdPS8VEgBk1e4rwrkmA0CCrB4KdgFc'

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
    hasCustomKey?: boolean
    keyLength?: number
    priceChannel?: string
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
        `HTTP ${response.status} en ${url} -> ${responseText.slice(0, 300)}`,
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

  const cleanHardcodedKey = HARDCODED_API_KEY.trim()
  const apiKey =
    cleanHardcodedKey &&
    cleanHardcodedKey !== 'TU_CLAVE_CF_LIVE_AQUI' &&
    cleanHardcodedKey !== 'PEGA_TU_CLAVE_AQUI'
      ? cleanHardcodedKey
      : process.env.CONTROL_FACILITO_API_KEY?.trim() || ''

  const baseUrl = normalizeBaseUrl(process.env.CONTROL_FACILITO_BASE_URL)
  const almacenId = process.env.CONTROL_FACILITO_ALMACEN_ID?.trim() || undefined
  const priceChannel =
    process.env.CONTROL_FACILITO_PRICE_CHANNEL?.trim() || 'precio_menor'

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
        priceChannel,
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

    const [categoriesRaw, productsRaw, inventoryRaw] = await Promise.all([
      categoriesPromise,
      fetchPaginated<ControlFacilitoProductRaw>(baseUrl, '/productos', apiKey),
      fetchPaginated<ControlFacilitoInventoryRaw>(
        baseUrl,
        '/inventario',
        apiKey,
        inventoryQuery,
      ).catch(() => [] as ControlFacilitoInventoryRaw[]),
    ])

    const { products, categories } = mapControlFacilitoCatalog({
      productsRaw,
      categoriesRaw,
      inventoryRaw,
      almacenId,
      priceChannel,
    })

    const isDebug = url.searchParams.get('debug') === '1'
    const debugPayload = isDebug
      ? {
          priceChannel,
          sampleRawProducts: productsRaw.slice(0, 3).map((item) => {
            const copy: Record<string, unknown> = {
              ...(item as unknown as Record<string, unknown>),
            }
            delete copy.costo
            return copy
          }),
          sampleRawCategories: categoriesRaw.slice(0, 10),
        }
      : undefined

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
    const realError =
      error instanceof Error ? `${error.name}: ${error.message}` : String(error)

    return jsonResponse(
      {
        products: [],
        categories: [],
        degraded: true,
        error: realError,
        debug: {
          hasCustomKey: Boolean(apiKey),
          keyLength: apiKey.length,
        },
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
