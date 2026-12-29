import { useMemo } from 'react'
import type {
  CategoryInfo,
  Product,
  ProductCategoryId,
  ProductFilterState,
  ProductSortOption,
} from '@/types'
import { normalizeSearchText } from '@/utils/format'

function sortProducts(items: Product[], sort: ProductSortOption): Product[] {
  const copy = [...items]
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return copy.sort((a, b) => b.price - a.price)
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    case 'name-asc':
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    case 'featured':
    default:
      return copy.sort((a, b) => Number(b.featured) - Number(a.featured))
  }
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

  const categoryCounts = useMemo(() => {
    const counts = new Map<ProductCategoryId | 'all', number>()
    counts.set('all', products.length)
    for (const product of products) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1)
    }
    return counts
  }, [products])

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalizeSearchText(filters.query)

    const matched = products.filter((product) => {
      if (filters.category !== 'all' && product.category !== filters.category) {
        return false
      }

      if (
        filters.onlyOffers &&
        !(product.originalPrice && product.originalPrice > product.price)
      ) {
        return false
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
        const categoryTerms = categoryLabelMap.get(product.category) ?? product.category
        const searchable = normalizeSearchText(
          [
            product.name,
            product.code ?? '',
            product.barcode ?? '',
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

    return sortProducts(matched, filters.sort)
  }, [
    products,
    categoryLabelMap,
    filters.query,
    filters.category,
    filters.prescription,
    filters.sort,
    filters.onlyOffers,
  ])

  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.category !== 'all' ||
    filters.prescription !== 'all' ||
    filters.sort !== 'featured' ||
    Boolean(filters.onlyOffers)

  return {
    filteredProducts,
    categoryCounts,
    hasActiveFilters,
  }
}
