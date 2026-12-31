import { useMemo } from 'react'
import { resolveUnifiedCategoryId } from '@/config/categories'
import type {
  CategoryInfo,
  Product,
  ProductCategoryId,
  ProductFilterState,
  ProductSortOption,
} from '@/types'
import { normalizeSearchText } from '@/utils/format'

export interface BrandFacet {
  name: string
  count: number
}

export interface SubcategoryFacet {
  value: string
  label: string
  count: number
}

function getFeaturedScore(product: Product): number {
  let score = 0
  if (Number.isFinite(product.price) && product.price > 0) score += 20
  if (product.featured) score += 10
  if (!product.image.startsWith('/images/cat-')) score += 6
  if (product.shortDescription.trim().length > 0) score += 2
  if (product.stock > 0 || product.trackInventory === false) score += 1
  return score
}

const UNIT_PRODUCT_PATTERN =
  /\b(unidad|unid|und|comp|comprimido|caps|capsula|tab|tableta|sobre|sachet|amp|ampolla)\b/i

function isUnitProduct(product: Product): boolean {
  const presentation = normalizeSearchText(product.presentation ?? '')
  if (presentation === 'unidad') return true
  const combined = normalizeSearchText(
    [product.presentation ?? '', product.unit ?? '', product.name].join(' '),
  )
  return UNIT_PRODUCT_PATTERN.test(combined)
}

function sortProducts(items: Product[], sort: ProductSortOption): Product[] {
  const copy = [...items]
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => {
        const aHasPrice = a.price > 0 ? 0 : 1
        const bHasPrice = b.price > 0 ? 0 : 1
        if (aHasPrice !== bHasPrice) return aHasPrice - bHasPrice
        return a.price - b.price
      })
    case 'price-desc':
      return copy.sort((a, b) => b.price - a.price)
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    case 'name-asc':
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    case 'featured':
    default:
      return copy.sort(
        (a, b) =>
          getFeaturedScore(b) - getFeaturedScore(a) ||
          a.name.localeCompare(b.name, 'es'),
      )
  }
}

export function getProductBrandLabel(product: Product): string {
  const candidate = product.brand?.trim() || product.laboratory?.trim() || ''
  if (!candidate || normalizeSearchText(candidate) === 'pharma-wasi') {
    return ''
  }
  return candidate
}

export function useProductCatalog(
  products: Product[],
  filters: ProductFilterState,
  categories: CategoryInfo[] = [],
) {
  const categoryLabelMap = useMemo(
    () =>
      new Map<ProductCategoryId, string>(
        categories.map((category) => [
          category.id,
          `${category.name} ${category.shortName}`,
        ]),
      ),
    [categories],
  )

  const classifiedProducts = useMemo(
    () =>
      products.map((product) => ({
        product,
        unifiedCategory: resolveUnifiedCategoryId(product),
      })),
    [products],
  )

  const categoryCounts = useMemo(() => {
    const counts = new Map<ProductCategoryId | 'all', number>()
    counts.set('all', classifiedProducts.length)
    for (const item of classifiedProducts) {
      counts.set(
        item.unifiedCategory,
        (counts.get(item.unifiedCategory) ?? 0) + 1,
      )
    }
    return counts
  }, [classifiedProducts])

  const availableBrands = useMemo<BrandFacet[]>(() => {
    const counts = new Map<string, number>()
    for (const product of products) {
      const label = getProductBrandLabel(product)
      if (!label) continue
      counts.set(label, (counts.get(label) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'es'))
  }, [products])

  const availableSubcategories = useMemo<SubcategoryFacet[]>(() => {
    const namedCounts = new Map<string, number>()
    const idCounts = new Map<string, number>()

    for (const product of products) {
      const subName = product.subcategory?.trim()
      if (subName) {
        namedCounts.set(subName, (namedCounts.get(subName) ?? 0) + 1)
      }
      const subId = product.subcategoryId?.trim()
      if (subId) {
        idCounts.set(subId, (idCounts.get(subId) ?? 0) + 1)
      }
    }

    if (namedCounts.size > 0) {
      return Array.from(namedCounts.entries())
        .map(([value, count]) => ({ value, label: value, count }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es'))
    }

    if (idCounts.size >= 2) {
      return Array.from(idCounts.entries())
        .map(([value, count]) => ({
          value,
          label: `Subcategoría #${value}`,
          count,
        }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es'))
    }

    return []
  }, [products])

  const activeBrand = filters.brand && filters.brand !== 'all' ? filters.brand : ''
  const activeBrandsKey = (filters.brands ?? []).join('|')
  const activeSubcategory =
    filters.subcategory && filters.subcategory !== 'all'
      ? filters.subcategory
      : ''

  const { filteredProducts, isOffersFallback } = useMemo(() => {
    const normalizedQuery = normalizeSearchText(filters.query)
    const normalizedSubcategory = normalizeSearchText(activeSubcategory)
    const selectedBrandsSet = new Set(
      (activeBrandsKey ? activeBrandsKey.split('|') : [])
        .concat(activeBrand ? [activeBrand] : [])
        .map((brand) => normalizeSearchText(brand))
        .filter(Boolean),
    )

    const baseMatched = classifiedProducts
      .filter(({ product, unifiedCategory }) => {
        if (filters.category !== 'all' && unifiedCategory !== filters.category) {
          return false
        }

        if (selectedBrandsSet.size > 0) {
          const brandNorm = normalizeSearchText(getProductBrandLabel(product))
          if (!selectedBrandsSet.has(brandNorm)) {
            return false
          }
        }

        if (normalizedSubcategory) {
          const matchesName =
            normalizeSearchText(product.subcategory ?? '') ===
            normalizedSubcategory
          const matchesId =
            normalizeSearchText(product.subcategoryId ?? '') ===
            normalizedSubcategory
          if (!matchesName && !matchesId) {
            return false
          }
        }

        if (filters.prescription === 'otc' && product.requiresPrescription) {
          return false
        }

        if (filters.prescription === 'rx' && !product.requiresPrescription) {
          return false
        }

        if (normalizedQuery.length > 0) {
          if (normalizedQuery === 'sin receta') {
            return !product.requiresPrescription
          }

          const prescriptionTerms = product.requiresPrescription
            ? 'con receta medica prescripcion rx'
            : 'venta libre otc'
          const categoryTerms =
            categoryLabelMap.get(unifiedCategory) ?? unifiedCategory
          const searchable = normalizeSearchText(
            [
              product.name,
              product.code ?? '',
              product.barcode ?? '',
              product.brand ?? '',
              product.subcategory ?? '',
              product.model ?? '',
              product.activeIngredient,
              product.laboratory,
              product.shortDescription,
              product.description,
              product.presentation,
              categoryTerms,
              prescriptionTerms,
            ].join(' '),
          )
          return searchable.includes(normalizedQuery)
        }

        return true
      })
      .map((item) => item.product)

    let working = baseMatched
    let offersFallback = false

    if (filters.onlyByUnit) {
      const unitMatches = working.filter(isUnitProduct)
      working = unitMatches.length > 0 ? unitMatches : working
    }

    if (filters.onlyFeatured) {
      const explicitFeatured = working.filter((product) => product.featured)
      const featuredMatches =
        explicitFeatured.length > 0
          ? explicitFeatured
          : working.filter((product) => product.price > 0)
      if (featuredMatches.length > 0) {
        working = featuredMatches
      }
    }

    if (filters.onlyOffers) {
      const discounted = working.filter(
        (product) =>
          product.specialOffer === true ||
          (product.specialOffer !== false &&
            Boolean(product.originalPrice && product.originalPrice > product.price)),
      )
      if (discounted.length > 0) {
        working = discounted
      } else {
        offersFallback = working.length > 0
      }
    }

    return {
      filteredProducts: sortProducts(
        working,
        offersFallback ? 'featured' : filters.sort,
      ),
      isOffersFallback: offersFallback,
    }
  }, [
    classifiedProducts,
    categoryLabelMap,
    filters.query,
    filters.category,
    activeBrand,
    activeBrandsKey,
    activeSubcategory,
    filters.prescription,
    filters.sort,
    filters.onlyOffers,
    filters.onlyFeatured,
    filters.onlyByUnit,
  ])

  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.category !== 'all' ||
    Boolean(activeBrand) ||
    Boolean(activeBrandsKey) ||
    Boolean(activeSubcategory) ||
    filters.prescription !== 'all' ||
    filters.sort !== 'featured' ||
    Boolean(filters.onlyOffers) ||
    Boolean(filters.onlyFeatured) ||
    Boolean(filters.onlyByUnit)

  return {
    filteredProducts,
    categoryCounts,
    availableBrands,
    availableSubcategories,
    hasActiveFilters,
    isOffersFallback,
  }
}
