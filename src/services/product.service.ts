import { APP_CONFIG } from '@/config/app.config'
import type { CategoryInfo, Product, ProductCategoryId } from '@/types'

interface CatalogPayload {
  products: Product[]
  categories: CategoryInfo[]
  degraded?: boolean
}

const CACHE_TTL_MS = 60_000
const REQUEST_TIMEOUT_MS = 12_000

const EMPTY_CATALOG: CatalogPayload = {
  products: [],
  categories: [],
}

let cachedCatalog: { data: CatalogPayload; expiresAt: number } | null = null
let inFlightRequest: Promise<CatalogPayload> | null = null

export const isRemoteApiConfigured = Boolean(APP_CONFIG.catalogEndpoint)

function buildCatalogUrl(resource: 'catalog' | 'products' | 'categories'): string {
  const base = APP_CONFIG.catalogEndpoint.replace(/\/+$/, '')
  const separator = base.includes('?') ? '&' : '?'
  return `${base}${separator}resource=${resource}`
}

function normalizeCatalogPayload(raw: unknown): CatalogPayload {
  if (!raw || typeof raw !== 'object') {
    return EMPTY_CATALOG
  }

  const record = raw as Partial<{ products: unknown; categories: unknown; degraded: unknown }>
  const products = Array.isArray(record.products)
    ? (record.products as Product[])
    : []
  const categories = Array.isArray(record.categories)
    ? (record.categories as CategoryInfo[])
    : []

  return {
    products,
    categories,
    degraded: Boolean(record.degraded),
  }
}

async function fetchCatalog(): Promise<CatalogPayload> {
  const now = Date.now()
  if (cachedCatalog && cachedCatalog.expiresAt > now) {
    return cachedCatalog.data
  }

  if (inFlightRequest) {
    return inFlightRequest
  }

  inFlightRequest = (async () => {
    const controller = new AbortController()
    const timeoutId = globalThis.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    const url = buildCatalogUrl('catalog')

    console.log('[Catalogo] Solicitando URL:', url)

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })

      const contentType = response.headers.get('content-type') ?? ''
      if (!response.ok || !contentType.toLowerCase().includes('application/json')) {
        const errorBody = await response.text().catch(() => '(sin cuerpo)')
        console.error('[Catalogo] Respuesta con error o formato invalido:', {
          url,
          status: response.status,
          statusText: response.statusText,
          contentType,
          body: errorBody,
        })
        return EMPTY_CATALOG
      }

      const raw: unknown = await response.json()
      const data = normalizeCatalogPayload(raw)

      console.log('[Catalogo] Datos recibidos:', {
        productos: data.products.length,
        categorias: data.categories.length,
        degraded: data.degraded,
        raw,
      })

      if (!data.degraded && (data.products.length > 0 || data.categories.length > 0)) {
        cachedCatalog = {
          data,
          expiresAt: Date.now() + CACHE_TTL_MS,
        }
      }

      return data
    } catch (error) {
      console.error('[Catalogo] Fallo de red o timeout:', error)
      return EMPTY_CATALOG
    } finally {
      globalThis.clearTimeout(timeoutId)
      inFlightRequest = null
    }
  })()

  return inFlightRequest
}

export function clearCatalogCache(): void {
  cachedCatalog = null
  inFlightRequest = null
}

export async function getAllProducts(): Promise<Product[]> {
  const { products } = await fetchCatalog()
  return [...products]
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  const { products } = await fetchCatalog()
  return products.filter((product) => product.featured).slice(0, limit)
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const trimmed = slug.trim()
  if (!trimmed) return undefined
  const { products } = await fetchCatalog()
  return products.find((product) => product.slug === trimmed)
}

export async function getRelatedProducts(
  product: Product,
  limit = 4,
): Promise<Product[]> {
  const { products } = await fetchCatalog()
  const sameCategory = products.filter(
    (item) => item.category === product.category && item.id !== product.id,
  )
  const others = products.filter(
    (item) => item.category !== product.category && item.id !== product.id,
  )
  return [...sameCategory, ...others].slice(0, limit)
}

export async function getCategories(): Promise<CategoryInfo[]> {
  const { categories } = await fetchCatalog()
  return [...categories]
}

export async function getCategoryById(
  id: ProductCategoryId,
): Promise<CategoryInfo | undefined> {
  const trimmed = id.trim()
  if (!trimmed) return undefined
  const { categories } = await fetchCatalog()
  return categories.find((category) => category.id === trimmed)
}
