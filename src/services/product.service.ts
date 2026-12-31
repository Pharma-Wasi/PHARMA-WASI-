import { APP_CONFIG } from '@/config/app.config'
import {
  getCategoryFallbackImage,
  getUnifiedCategoryInfos,
  resolveUnifiedCategoryId,
} from '@/config/categories'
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

function mergeOfficialCategories(rawCategories: CategoryInfo[]): CategoryInfo[] {
  const official = getUnifiedCategoryInfos()
  const seen = new Set<string>(official.map((category) => category.id))
  const extras = rawCategories.filter((category) => {
    if (!category?.id || seen.has(category.id)) return false
    seen.add(category.id)
    return true
  })
  return [...official, ...extras]
}

function normalizeCatalogPayload(raw: unknown): CatalogPayload {
  if (!raw || typeof raw !== 'object') {
    return EMPTY_CATALOG
  }

  const record = raw as Partial<{ products: unknown; categories: unknown; degraded: unknown }>
  const rawProducts = Array.isArray(record.products)
    ? (record.products as Product[])
    : []
  const rawCategories = Array.isArray(record.categories)
    ? (record.categories as CategoryInfo[])
    : []

  const products = rawProducts.map((product) => {
    const resolvedCategory = resolveUnifiedCategoryId(product)
    const image =
      typeof product.image === 'string' &&
      product.image.startsWith('/images/cat-')
        ? getCategoryFallbackImage(resolvedCategory)
        : product.image
    if (product.category === resolvedCategory && product.image === image) {
      return product
    }
    return {
      ...product,
      category: resolvedCategory,
      image,
    }
  })

  const categories =
    products.length > 0 || rawCategories.length > 0
      ? mergeOfficialCategories(rawCategories)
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

    try {
      const response = await fetch(buildCatalogUrl('catalog'), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })

      const contentType = response.headers.get('content-type') ?? ''
      if (!response.ok || !contentType.toLowerCase().includes('application/json')) {
        return EMPTY_CATALOG
      }

      const raw: unknown = await response.json()
      const data = normalizeCatalogPayload(raw)

      if (!data.degraded && (data.products.length > 0 || data.categories.length > 0)) {
        cachedCatalog = {
          data,
          expiresAt: Date.now() + CACHE_TTL_MS,
        }
      }

      return data
    } catch {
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
  return (
    categories.find((category) => category.id === trimmed) ??
    getUnifiedCategoryInfos().find((category) => category.id === trimmed)
  )
}
