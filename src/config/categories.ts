import type { CategoryInfo, Product } from '@/types'
import {
  UNIFIED_CATEGORY_IDS,
  classifyByKeywords,
  clearCategoryOverrides,
  getCategoryMapData,
  getCategoryOverrides,
  resolveProductCategory,
  resolveProductCategoryWithSource,
  setCategoryOverrides,
} from './categoryClassifier'
import type {
  CategoryMapEntry,
  CategoryMapFile,
  CategoryOverrides,
  CategoryResolutionResult,
  CategoryResolutionSource,
  ClassifiableProductInput,
  UnifiedCategoryId,
} from './categoryClassifier'

export {
  UNIFIED_CATEGORY_IDS,
  classifyByKeywords,
  clearCategoryOverrides,
  getCategoryMapData,
  getCategoryOverrides,
  resolveProductCategory,
  resolveProductCategoryWithSource,
  setCategoryOverrides,
}
export type {
  CategoryMapEntry,
  CategoryMapFile,
  CategoryOverrides,
  CategoryResolutionResult,
  CategoryResolutionSource,
  ClassifiableProductInput,
  UnifiedCategoryId,
}

export type CategoryFilterGroup = 'medicamentos' | 'bienestar'

export interface UnifiedCategoryDefinition {
  id: UnifiedCategoryId
  name: string
  shortName: string
  subtitle: string
  ctaLabel: string
  pastelBg: string
  cardTint: string
  bannerImage: string
  group: CategoryFilterGroup
}

export const UNIFIED_CATEGORIES: ReadonlyArray<UnifiedCategoryDefinition> = [
  {
    id: 'medicamentos',
    name: 'Medicamentos',
    shortName: 'Medicamentos',
    subtitle: 'Analgésicos • Antibióticos • Antigripales • Antiinflamatorios',
    ctaLabel: 'Explorar medicamentos',
    pastelBg: '#e8f3fe',
    cardTint: '#f2f7fd',
    bannerImage: '/images/categories/medicamentos.webp',
    group: 'medicamentos',
  },
  {
    id: 'vitaminas',
    name: 'Vitaminas y Suplementos',
    shortName: 'Vitaminas',
    subtitle: 'Multivitamínicos • Defensas • Minerales • Energía',
    ctaLabel: 'Ver productos',
    pastelBg: '#fef3d9',
    cardTint: '#fff9eb',
    bannerImage: '/images/categories/vitaminas.webp',
    group: 'bienestar',
  },
  {
    id: 'cuidado-personal',
    name: 'Cuidado Personal',
    shortName: 'Cuidado Personal',
    subtitle: 'Higiene • Desodorantes • Cuidado capilar y corporal',
    ctaLabel: 'Ver productos',
    pastelBg: '#e4f6f4',
    cardTint: '#f1fbf9',
    bannerImage: '/images/categories/cuidado-personal.webp',
    group: 'bienestar',
  },
  {
    id: 'dermocosmetica',
    name: 'Dermocosmética',
    shortName: 'Dermocosmética',
    subtitle: 'Protectores solares • Cremas faciales • Hidratación',
    ctaLabel: 'Ver productos',
    pastelBg: '#fceee8',
    cardTint: '#fff7f3',
    bannerImage: '/images/categories/dermocosmetica.webp',
    group: 'bienestar',
  },
  {
    id: 'mama-y-bebe',
    name: 'Mamá y Bebé',
    shortName: 'Mamá y Bebé',
    subtitle: 'Fórmulas infantiles • Pañales • Accesorios • Cuidado',
    ctaLabel: 'Ver productos',
    pastelBg: '#ebf2fe',
    cardTint: '#f4f7fe',
    bannerImage: '/images/categories/mama-y-bebe.webp',
    group: 'bienestar',
  },
  {
    id: 'primeros-auxilios',
    name: 'Primeros Auxilios',
    shortName: 'Primeros Auxilios',
    subtitle: 'Botiquín • Gasas • Vendas • Antisépticos',
    ctaLabel: 'Ver productos',
    pastelBg: '#fceaea',
    cardTint: '#fff4f4',
    bannerImage: '/images/categories/primeros-auxilios.webp',
    group: 'medicamentos',
  },
  {
    id: 'equipos-medicos',
    name: 'Equipos Médicos',
    shortName: 'Equipos Médicos',
    subtitle: 'Tensiómetros • Termómetros • Oxímetros • Nebulizadores',
    ctaLabel: 'Ver productos',
    pastelBg: '#e7f0fb',
    cardTint: '#f2f7fd',
    bannerImage: '/images/categories/equipos-medicos.webp',
    group: 'medicamentos',
  },
  {
    id: 'nutricion',
    name: 'Nutrición y Deporte',
    shortName: 'Nutrición',
    subtitle: 'Suplementos deportivos • Proteínas • Dietética',
    ctaLabel: 'Ver productos',
    pastelBg: '#eef2fb',
    cardTint: '#f6f8fd',
    bannerImage: '/images/categories/nutricion.webp',
    group: 'bienestar',
  },
  {
    id: 'cuidado-bucal',
    name: 'Cuidado Bucal',
    shortName: 'Cuidado Bucal',
    subtitle: 'Dentífricos • Enjuagues • Cepillos • Cuidado dental',
    ctaLabel: 'Ver productos',
    pastelBg: '#e6f5f9',
    cardTint: '#f2fafc',
    bannerImage: '/images/categories/cuidado-bucal.webp',
    group: 'bienestar',
  },
] as const

const UNIFIED_CATEGORY_MAP = new Map<string, UnifiedCategoryDefinition>(
  UNIFIED_CATEGORIES.map((category) => [category.id, category]),
)

const CATEGORY_FALLBACK_IMAGES: Record<UnifiedCategoryId, string> = {
  medicamentos: '/images/cat-medicamentos.jpg',
  vitaminas: '/images/cat-vitaminas.jpg',
  'cuidado-personal': '/images/cat-cuidado-personal.jpg',
  dermocosmetica: '/images/cat-cuidado-personal.jpg',
  'mama-y-bebe': '/images/cat-mama-bebe.jpg',
  'primeros-auxilios': '/images/cat-primeros-auxilios.jpg',
  'equipos-medicos': '/images/cat-primeros-auxilios.jpg',
  nutricion: '/images/cat-nutricion.jpg',
  'cuidado-bucal': '/images/cat-cuidado-personal.jpg',
}

export function getCategoryFallbackImage(
  categoryId: UnifiedCategoryId,
): string {
  return CATEGORY_FALLBACK_IMAGES[categoryId] ?? '/images/cat-medicamentos.jpg'
}

export function getUnifiedCategoryInfos(): CategoryInfo[] {
  return UNIFIED_CATEGORIES.map((category) => ({
    id: category.id,
    name: category.name,
    shortName: category.shortName,
    description: category.subtitle,
    image: getCategoryFallbackImage(category.id),
  }))
}

/**
 * Clasifica cada producto de Control Facilito en exactamente UNA de las 9
 * categorías oficiales de Pharma-Wasi usando el mapa curado (y overrides
 * de administración), luego palabras clave y finalmente la categoría de la API.
 */
export function resolveUnifiedCategoryId(product: Product): UnifiedCategoryId {
  return resolveProductCategory(product)
}

export function getUnifiedCategoryById(
  id: string,
): UnifiedCategoryDefinition | undefined {
  return UNIFIED_CATEGORY_MAP.get(id)
}

export function countProductsByUnifiedCategory(
  products: Product[],
): Record<UnifiedCategoryId, number> {
  const counts: Record<UnifiedCategoryId, number> = {
    medicamentos: 0,
    vitaminas: 0,
    'cuidado-personal': 0,
    dermocosmetica: 0,
    'mama-y-bebe': 0,
    'primeros-auxilios': 0,
    'equipos-medicos': 0,
    nutricion: 0,
    'cuidado-bucal': 0,
  }

  for (const product of products) {
    const id = resolveUnifiedCategoryId(product)
    counts[id] += 1
  }

  return counts
}
