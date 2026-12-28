import { APP_CONFIG } from '@/config/app.config'
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from '@/data'
import type { CategoryInfo, Product, ProductCategoryId } from '@/types'

/**
 * Capa de servicio desacoplada de la fuente de datos.
 * Cuando se conecte una API real en `APP_CONFIG.apiBaseUrl`, basta con
 * reemplazar la implementación interna sin modificar componentes ni páginas.
 */
export const isRemoteApiConfigured = Boolean(APP_CONFIG.apiBaseUrl)

export function getAllProducts(): Product[] {
  return [...MOCK_PRODUCTS]
}

export function getFeaturedProducts(limit = 4): Product[] {
  return MOCK_PRODUCTS.filter((product) => product.featured).slice(0, limit)
}

export function getProductBySlug(slug: string): Product | undefined {
  return MOCK_PRODUCTS.find((product) => product.slug === slug)
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = MOCK_PRODUCTS.filter(
    (item) => item.category === product.category && item.id !== product.id,
  )
  const others = MOCK_PRODUCTS.filter(
    (item) => item.category !== product.category && item.id !== product.id,
  )
  return [...sameCategory, ...others].slice(0, limit)
}

export function getCategories(): CategoryInfo[] {
  return [...MOCK_CATEGORIES]
}

export function getCategoryById(id: ProductCategoryId): CategoryInfo | undefined {
  return MOCK_CATEGORIES.find((category) => category.id === id)
}
