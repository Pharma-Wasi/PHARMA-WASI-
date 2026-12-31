import rawCatalogControls from '../data/catalog-controls.json' with { type: 'json' }
import {
  UNIFIED_CATEGORY_SET,
  resolveProductCategoryWithSource,
  setCategoryOverrides,
} from './categoryClassifier.js'
import type {
  ClassifiableProductInput,
  UnifiedCategoryId,
} from './categoryClassifier.js'

export interface GlobalCatalogRules {
  hideZeroStock: boolean
  hideZeroPrice: boolean
}

export interface ProductControlEntry {
  hidden?: boolean
  category?: UnifiedCategoryId | null
  stockOverride?: number | null
  featured?: boolean | null
  specialOffer?: boolean | null
  note?: string
  updatedAt?: string
}

export interface CatalogControlsFile {
  version: 1
  globalRules: GlobalCatalogRules
  products: Record<string, ProductControlEntry>
  updatedAt: string | null
  updatedBy: string | null
}

export type ProductVisibilityReason =
  | 'visible'
  | 'hidden-manual'
  | 'hidden-zero-stock'
  | 'hidden-zero-price'

export interface ControllableProductInput extends ClassifiableProductInput {
  id: string
  price: number
  stock: number
  trackInventory?: boolean
  featured: boolean
  specialOffer?: boolean
  image?: string
}

export interface EvaluatedProductControl<T extends ControllableProductInput> {
  product: T
  rule: ProductControlEntry | undefined
  baseCategory: UnifiedCategoryId
  effectiveCategory: UnifiedCategoryId
  categoryModified: boolean
  stockOverride: number | null
  effectiveStock: number
  effectiveTrackInventory: boolean | undefined
  effectiveFeatured: boolean
  effectiveSpecialOffer: boolean | undefined
  visibility: ProductVisibilityReason
  isVisible: boolean
}

export function createDefaultCatalogControls(): CatalogControlsFile {
  return {
    version: 1,
    globalRules: {
      hideZeroStock: true,
      hideZeroPrice: true,
    },
    products: {},
    updatedAt: null,
    updatedBy: null,
  }
}

function isUnifiedCategoryId(value: unknown): value is UnifiedCategoryId {
  return typeof value === 'string' && UNIFIED_CATEGORY_SET.has(value)
}

export function pruneProductControlEntry(
  entry: Partial<ProductControlEntry> | null | undefined,
): ProductControlEntry | null {
  if (!entry || typeof entry !== 'object') return null

  const cleaned: ProductControlEntry = {}
  let hasRule = false

  if (entry.hidden === true) {
    cleaned.hidden = true
    hasRule = true
  }

  if (isUnifiedCategoryId(entry.category)) {
    cleaned.category = entry.category
    hasRule = true
  }

  if (
    typeof entry.stockOverride === 'number' &&
    Number.isFinite(entry.stockOverride) &&
    entry.stockOverride >= 0
  ) {
    cleaned.stockOverride = Math.floor(entry.stockOverride)
    hasRule = true
  }

  if (typeof entry.featured === 'boolean') {
    cleaned.featured = entry.featured
    hasRule = true
  }

  if (typeof entry.specialOffer === 'boolean') {
    cleaned.specialOffer = entry.specialOffer
    hasRule = true
  }

  const trimmedNote = typeof entry.note === 'string' ? entry.note.trim() : ''
  if (trimmedNote.length > 0) {
    cleaned.note = trimmedNote.slice(0, 400)
    hasRule = true
  }

  if (!hasRule) return null

  if (typeof entry.updatedAt === 'string' && entry.updatedAt.trim().length > 0) {
    cleaned.updatedAt = entry.updatedAt.trim()
  }

  return cleaned
}

export function validateAndNormalizeCatalogControls(
  raw: unknown,
): { ok: true; data: CatalogControlsFile } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'El archivo de controles debe ser un objeto JSON.' }
  }

  const record = raw as Record<string, unknown>
  if (record.version !== undefined && record.version !== 1) {
    return { ok: false, error: 'Versión de esquema de controles no soportada.' }
  }

  const rawGlobal = record.globalRules
  if (rawGlobal !== undefined && (!rawGlobal || typeof rawGlobal !== 'object' || Array.isArray(rawGlobal))) {
    return { ok: false, error: 'Las reglas globales no tienen un formato válido.' }
  }

  const globalRecord = (rawGlobal ?? {}) as Record<string, unknown>
  if (
    globalRecord.hideZeroStock !== undefined &&
    typeof globalRecord.hideZeroStock !== 'boolean'
  ) {
    return { ok: false, error: 'globalRules.hideZeroStock debe ser booleano.' }
  }
  if (
    globalRecord.hideZeroPrice !== undefined &&
    typeof globalRecord.hideZeroPrice !== 'boolean'
  ) {
    return { ok: false, error: 'globalRules.hideZeroPrice debe ser booleano.' }
  }

  const rawProducts = record.products
  if (
    rawProducts !== undefined &&
    (!rawProducts || typeof rawProducts !== 'object' || Array.isArray(rawProducts))
  ) {
    return { ok: false, error: 'El campo products debe ser un diccionario.' }
  }

  const productsRecord = (rawProducts ?? {}) as Record<string, unknown>
  const normalizedProducts: Record<string, ProductControlEntry> = {}
  const sortedIds = Object.keys(productsRecord)
    .map((id) => id.trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'en'))

  for (const id of sortedIds) {
    const rawEntry = productsRecord[id]
    if (!rawEntry || typeof rawEntry !== 'object' || Array.isArray(rawEntry)) {
      return { ok: false, error: `La regla del producto "${id}" no es válida.` }
    }

    const entry = rawEntry as Record<string, unknown>
    if (entry.hidden !== undefined && typeof entry.hidden !== 'boolean') {
      return { ok: false, error: `hidden inválido para el producto "${id}".` }
    }
    if (
      entry.category !== undefined &&
      entry.category !== null &&
      !isUnifiedCategoryId(entry.category)
    ) {
      return {
        ok: false,
        error: `Categoría inválida "${String(entry.category)}" para el producto "${id}".`,
      }
    }
    if (entry.stockOverride !== undefined && entry.stockOverride !== null) {
      if (
        typeof entry.stockOverride !== 'number' ||
        !Number.isFinite(entry.stockOverride) ||
        entry.stockOverride < 0 ||
        !Number.isInteger(entry.stockOverride)
      ) {
        return {
          ok: false,
          error: `stockOverride inválido para el producto "${id}". Debe ser un entero >= 0.`,
        }
      }
    }
    if (
      entry.featured !== undefined &&
      entry.featured !== null &&
      typeof entry.featured !== 'boolean'
    ) {
      return { ok: false, error: `featured inválido para el producto "${id}".` }
    }
    if (
      entry.specialOffer !== undefined &&
      entry.specialOffer !== null &&
      typeof entry.specialOffer !== 'boolean'
    ) {
      return { ok: false, error: `specialOffer inválido para el producto "${id}".` }
    }
    if (entry.note !== undefined && typeof entry.note !== 'string') {
      return { ok: false, error: `note inválido para el producto "${id}".` }
    }

    const pruned = pruneProductControlEntry({
      hidden: entry.hidden as boolean | undefined,
      category: entry.category as UnifiedCategoryId | null | undefined,
      stockOverride: entry.stockOverride as number | null | undefined,
      featured: entry.featured as boolean | null | undefined,
      specialOffer: entry.specialOffer as boolean | null | undefined,
      note: entry.note as string | undefined,
      updatedAt:
        typeof entry.updatedAt === 'string' ? entry.updatedAt : undefined,
    })

    if (pruned) {
      normalizedProducts[id] = pruned
    }
  }

  return {
    ok: true,
    data: {
      version: 1,
      globalRules: {
        hideZeroStock:
          typeof globalRecord.hideZeroStock === 'boolean'
            ? globalRecord.hideZeroStock
            : true,
        hideZeroPrice:
          typeof globalRecord.hideZeroPrice === 'boolean'
            ? globalRecord.hideZeroPrice
            : true,
      },
      products: normalizedProducts,
      updatedAt:
        typeof record.updatedAt === 'string' ? record.updatedAt : null,
      updatedBy:
        typeof record.updatedBy === 'string' ? record.updatedBy : null,
    },
  }
}

export function extractCategoryOverrides(
  controls: CatalogControlsFile,
): Record<string, UnifiedCategoryId> {
  const overrides: Record<string, UnifiedCategoryId> = {}
  for (const [id, entry] of Object.entries(controls.products)) {
    if (isUnifiedCategoryId(entry.category)) {
      overrides[id] = entry.category
    }
  }
  return overrides
}

const STATIC_VALIDATION = validateAndNormalizeCatalogControls(rawCatalogControls)
const STATIC_CATALOG_CONTROLS: CatalogControlsFile = STATIC_VALIDATION.ok
  ? STATIC_VALIDATION.data
  : createDefaultCatalogControls()

export function getStaticCatalogControls(): CatalogControlsFile {
  return STATIC_CATALOG_CONTROLS
}

export function applyStaticCategoryOverrides(): void {
  setCategoryOverrides(extractCategoryOverrides(STATIC_CATALOG_CONTROLS))
}

applyStaticCategoryOverrides()

export function evaluateProductWithControls<T extends ControllableProductInput>(
  product: T,
  controls: CatalogControlsFile,
): EvaluatedProductControl<T> {
  const rule = controls.products[product.id]
  const baseCategory = resolveProductCategoryWithSource(product, undefined, {
    ignoreRuntimeOverrides: true,
  }).category
  const hasCategoryOverride = isUnifiedCategoryId(rule?.category)
  const effectiveCategory = hasCategoryOverride ? rule.category! : baseCategory
  const stockOverride =
    typeof rule?.stockOverride === 'number' &&
    Number.isFinite(rule.stockOverride) &&
    rule.stockOverride >= 0
      ? Math.floor(rule.stockOverride)
      : null
  const effectiveStock = stockOverride !== null ? stockOverride : product.stock
  const effectiveTrackInventory =
    stockOverride !== null ? true : product.trackInventory
  const effectiveFeatured =
    typeof rule?.featured === 'boolean' ? rule.featured : product.featured
  const effectiveSpecialOffer =
    typeof rule?.specialOffer === 'boolean'
      ? rule.specialOffer
      : product.specialOffer

  let visibility: ProductVisibilityReason = 'visible'
  if (rule?.hidden === true) {
    visibility = 'hidden-manual'
  } else if (controls.globalRules.hideZeroStock && effectiveStock <= 0) {
    visibility = 'hidden-zero-stock'
  } else if (
    controls.globalRules.hideZeroPrice &&
    (!Number.isFinite(product.price) || product.price <= 0)
  ) {
    visibility = 'hidden-zero-price'
  }

  return {
    product,
    rule,
    baseCategory,
    effectiveCategory,
    categoryModified: hasCategoryOverride && rule?.category !== baseCategory,
    stockOverride,
    effectiveStock,
    effectiveTrackInventory,
    effectiveFeatured,
    effectiveSpecialOffer,
    visibility,
    isVisible: visibility === 'visible',
  }
}

export function filterAndApplyPublicCatalogControls<
  T extends ControllableProductInput,
>(
  products: readonly T[],
  controls: CatalogControlsFile = STATIC_CATALOG_CONTROLS,
  resolveFallbackImage?: (category: UnifiedCategoryId) => string,
): T[] {
  const visible: T[] = []

  for (const product of products) {
    const evaluated = evaluateProductWithControls(product, controls)
    if (!evaluated.isVisible) continue

    const nextImage =
      typeof product.image === 'string' &&
      product.image.startsWith('/images/cat-') &&
      resolveFallbackImage
        ? resolveFallbackImage(evaluated.effectiveCategory)
        : product.image

    visible.push({
      ...product,
      category: evaluated.effectiveCategory,
      stock: evaluated.effectiveStock,
      trackInventory: evaluated.effectiveTrackInventory,
      featured: evaluated.effectiveFeatured,
      ...(evaluated.effectiveSpecialOffer !== undefined
        ? { specialOffer: evaluated.effectiveSpecialOffer }
        : {}),
      ...(nextImage !== undefined ? { image: nextImage } : {}),
    })
  }

  return visible
}

function comparableRuleSignature(
  entry: ProductControlEntry | undefined,
): string {
  const pruned = pruneProductControlEntry(entry)
  if (!pruned) return ''
  return JSON.stringify({
    hidden: pruned.hidden === true,
    category: pruned.category ?? null,
    stockOverride:
      typeof pruned.stockOverride === 'number' ? pruned.stockOverride : null,
    featured: typeof pruned.featured === 'boolean' ? pruned.featured : null,
    specialOffer:
      typeof pruned.specialOffer === 'boolean' ? pruned.specialOffer : null,
    note: pruned.note ?? '',
  })
}

export function countPendingControlChanges(
  saved: CatalogControlsFile,
  draft: CatalogControlsFile,
): {
  total: number
  changedProductIds: Set<string>
  globalRulesChanged: boolean
} {
  const globalRulesChanged =
    saved.globalRules.hideZeroStock !== draft.globalRules.hideZeroStock ||
    saved.globalRules.hideZeroPrice !== draft.globalRules.hideZeroPrice

  const changedProductIds = new Set<string>()
  const allIds = new Set<string>([
    ...Object.keys(saved.products),
    ...Object.keys(draft.products),
  ])

  for (const id of allIds) {
    if (
      comparableRuleSignature(saved.products[id]) !==
      comparableRuleSignature(draft.products[id])
    ) {
      changedProductIds.add(id)
    }
  }

  return {
    total: changedProductIds.size + (globalRulesChanged ? 1 : 0),
    changedProductIds,
    globalRulesChanged,
  }
}

export function updateProductRuleInControls(
  controls: CatalogControlsFile,
  productId: string,
  patch: Partial<ProductControlEntry>,
  nowIso = new Date().toISOString(),
): CatalogControlsFile {
  const existing = controls.products[productId] ?? {}
  const merged = pruneProductControlEntry({
    ...existing,
    ...patch,
    updatedAt: nowIso,
  })
  const nextProducts = { ...controls.products }

  if (merged) {
    nextProducts[productId] = merged
  } else {
    delete nextProducts[productId]
  }

  return {
    ...controls,
    products: nextProducts,
  }
}

export function resetProductRuleInControls(
  controls: CatalogControlsFile,
  productId: string,
): CatalogControlsFile {
  if (!(productId in controls.products)) return controls
  const nextProducts = { ...controls.products }
  delete nextProducts[productId]
  return {
    ...controls,
    products: nextProducts,
  }
}
