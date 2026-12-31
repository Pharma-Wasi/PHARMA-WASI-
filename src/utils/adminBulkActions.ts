import {
  resetProductRuleInControls,
  updateProductRuleInControls,
} from '../config/catalogControls.js'
import type { CatalogControlsFile } from '../config/catalogControls.js'
import type { UnifiedCategoryId } from '../config/categoryClassifier.js'

export type BulkLookup<V> =
  | ReadonlyMap<string, V>
  | Readonly<Record<string, V>>

function readLookup<V>(
  lookup: BulkLookup<V> | undefined,
  id: string,
): V | undefined {
  if (!lookup) return undefined
  if (lookup instanceof Map) {
    return lookup.get(id)
  }
  return (lookup as Readonly<Record<string, V>>)[id]
}

function collectUniqueIds(productIds: Iterable<string>): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const rawId of productIds) {
    const id = rawId.trim()
    if (!id || seen.has(id)) continue
    seen.add(id)
    result.push(id)
  }
  return result
}

export function bulkSetVisibility(
  controls: CatalogControlsFile,
  productIds: Iterable<string>,
  hidden: boolean,
  nowIso = new Date().toISOString(),
): CatalogControlsFile {
  const ids = collectUniqueIds(productIds)
  let next = controls
  for (const id of ids) {
    next = updateProductRuleInControls(next, id, { hidden }, nowIso)
  }
  return next
}

export function bulkSetCategory(
  controls: CatalogControlsFile,
  productIds: Iterable<string>,
  category: UnifiedCategoryId,
  baseCategoriesById?: BulkLookup<UnifiedCategoryId>,
  nowIso = new Date().toISOString(),
): CatalogControlsFile {
  const ids = collectUniqueIds(productIds)
  let next = controls
  for (const id of ids) {
    const baseCategory = readLookup(baseCategoriesById, id)
    const overrideValue = baseCategory === category ? null : category
    next = updateProductRuleInControls(
      next,
      id,
      { category: overrideValue },
      nowIso,
    )
  }
  return next
}

export function bulkSetFeatured(
  controls: CatalogControlsFile,
  productIds: Iterable<string>,
  featured: boolean | null,
  baseFeaturedById?: BulkLookup<boolean>,
  nowIso = new Date().toISOString(),
): CatalogControlsFile {
  const ids = collectUniqueIds(productIds)
  let next = controls
  for (const id of ids) {
    if (featured === null) {
      next = updateProductRuleInControls(next, id, { featured: null }, nowIso)
      continue
    }
    const baseFeatured = readLookup(baseFeaturedById, id)
    const overrideValue = baseFeatured === featured ? null : featured
    next = updateProductRuleInControls(
      next,
      id,
      { featured: overrideValue },
      nowIso,
    )
  }
  return next
}

export function bulkSetSpecialOffer(
  controls: CatalogControlsFile,
  productIds: Iterable<string>,
  specialOffer: boolean | null,
  baseSpecialOfferById?: BulkLookup<boolean>,
  nowIso = new Date().toISOString(),
): CatalogControlsFile {
  const ids = collectUniqueIds(productIds)
  let next = controls
  for (const id of ids) {
    if (specialOffer === null) {
      next = updateProductRuleInControls(
        next,
        id,
        { specialOffer: null },
        nowIso,
      )
      continue
    }
    const baseOffer = readLookup(baseSpecialOfferById, id)
    const overrideValue = baseOffer === specialOffer ? null : specialOffer
    next = updateProductRuleInControls(
      next,
      id,
      { specialOffer: overrideValue },
      nowIso,
    )
  }
  return next
}

export function bulkResetProductRules(
  controls: CatalogControlsFile,
  productIds: Iterable<string>,
): CatalogControlsFile {
  const ids = collectUniqueIds(productIds)
  let next = controls
  for (const id of ids) {
    next = resetProductRuleInControls(next, id)
  }
  return next
}

export function computeRangeSelection(
  orderedIds: readonly string[],
  anchorId: string | null,
  targetId: string,
): string[] {
  const targetIndex = orderedIds.indexOf(targetId)
  if (targetIndex === -1) return [targetId]
  if (!anchorId) return [targetId]
  const anchorIndex = orderedIds.indexOf(anchorId)
  if (anchorIndex === -1) return [targetId]

  const start = Math.min(anchorIndex, targetIndex)
  const end = Math.max(anchorIndex, targetIndex)
  return orderedIds.slice(start, end + 1)
}

export function isProductBaseSpecialOffer(product: {
  specialOffer?: boolean
  price: number
  originalPrice?: number
}): boolean {
  return (
    product.specialOffer === true ||
    Boolean(product.originalPrice && product.originalPrice > product.price)
  )
}

export function isEffectiveSpecialOffer(item: {
  product: {
    specialOffer?: boolean
    price: number
    originalPrice?: number
  }
  effectiveSpecialOffer: boolean | undefined
}): boolean {
  return (
    item.effectiveSpecialOffer === true ||
    (item.effectiveSpecialOffer !== false &&
      isProductBaseSpecialOffer(item.product))
  )
}
