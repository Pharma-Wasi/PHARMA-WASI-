export const PRODUCT_CATEGORY_IDS = [
  'medicamentos',
  'vitaminas',
  'cuidado-personal',
  'mama-y-bebe',
  'nutricion',
  'primeros-auxilios',
] as const

export type CanonicalCategoryId = (typeof PRODUCT_CATEGORY_IDS)[number]

/**
 * Permite tanto las categorías base de Pharma-Wasi como cualquier categoría
 * dinámica devuelta por Control Facilito.
 */
export type ProductCategoryId = string

export interface CategoryInfo {
  id: ProductCategoryId
  name: string
  shortName: string
  description: string
  image: string
}

export interface Product {
  id: string
  slug: string
  code?: string
  barcode?: string
  name: string
  activeIngredient: string
  category: ProductCategoryId
  brand?: string
  subcategory?: string
  subcategoryId?: string
  model?: string
  expirationDate?: string
  trackInventory?: boolean
  laboratory: string
  presentation: string
  unit?: string
  price: number
  originalPrice?: number
  stock: number
  requiresPrescription: boolean
  featured: boolean
  specialOffer?: boolean
  rating: number
  reviewCount: number
  shortDescription: string
  description: string
  usageIndications: string
  precautions: string
  image: string
}

export type PrescriptionFilter = 'all' | 'otc' | 'rx'

export type ProductSortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'rating'
  | 'name-asc'

export interface ProductFilterState {
  query: string
  category: ProductCategoryId | 'all'
  brand?: string | 'all'
  brands?: string[]
  subcategory?: string | 'all'
  prescription: PrescriptionFilter
  sort: ProductSortOption
  onlyOffers?: boolean
  onlyFeatured?: boolean
  onlyByUnit?: boolean
}
