import { APP_CONFIG } from '@/config/app.config'

export const isRemoteApiConfigured = Boolean(APP_CONFIG.apiBaseUrl)

function getAuthHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${APP_CONFIG.apiKey}`,
    'Content-Type': 'application/json',
  }
}

export async function getCategories(): Promise<any[]> {
  if (!APP_CONFIG.apiBaseUrl) return []

  try {
    const response = await fetch(`${APP_CONFIG.apiBaseUrl}/api/v1/categorias`, {
      headers: getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error('Error al conectar con la API')
    }

    const data = await response.json()
    return Array.isArray(data) ? data : []
  } catch (error) {
    console.error('Error al cargar categorias:', error)
    return []
  }
}

export async function getAllProducts(): Promise<any[]> {
  if (!APP_CONFIG.apiBaseUrl) return []

  try {
    const response = await fetch(`${APP_CONFIG.apiBaseUrl}/api/v1/productos`, {
      headers: getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error('Error al conectar con la API')
    }

    const data = await response.json()
    return Array.isArray(data) ? data : []
  } catch (error) {
    console.error('Error al cargar productos:', error)
    return []
  }
}

export async function getCategoryById(
  categoryId: string,
): Promise<any | undefined> {
  const categories = await getCategories()
  return categories.find((cat: any) => String(cat.id) === String(categoryId))
}

export async function getProductBySlug(slug: string): Promise<any | undefined> {
  const products = await getAllProducts()
  return products.find(
    (product: any) => product.slug === slug || String(product.id) === slug,
  )
}

export async function getRelatedProducts(
  product: any,
  limit = 4,
): Promise<any[]> {
  if (!product) return []
  const products = await getAllProducts()
  return products
    .filter(
      (item: any) =>
        item.id !== product.id && item.category === product.category,
    )
    .slice(0, limit)
}
