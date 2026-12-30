import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCatalog } from '@/components/catalog/ProductCatalog'
import { useCatalogData } from '@/hooks/useCatalogData'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import type {
  PrescriptionFilter,
  ProductCategoryId,
  ProductFilterState,
  ProductSortOption,
} from '@/types'
import './CatalogPage.css'

function parseCategoryParam(raw: string | null): ProductCategoryId | 'all' {
  const trimmed = raw?.trim().toLowerCase()
  if (!trimmed) return 'all'
  return trimmed
}

export default function CatalogPage() {
  useDocumentMeta({
    title: 'Catálogo farmacéutico',
    description:
      'Explora el catálogo completo de Pharma-Wasi en Cochabamba: medicamentos, vitaminas, cuidado personal, mamá y bebé, nutrición y primeros auxilios.',
  })

  const [searchParams, setSearchParams] = useSearchParams()
  const [prescription, setPrescription] = useState<PrescriptionFilter>('all')
  const [sort, setSort] = useState<ProductSortOption>('featured')

  const { products, categories, isLoading, reload } = useCatalogData()

  const filters: ProductFilterState = useMemo(
    () => ({
      query: searchParams.get('q') ?? '',
      category: parseCategoryParam(searchParams.get('categoria')),
      brand: searchParams.get('marca')?.trim() || 'all',
      subcategory: searchParams.get('subcategoria')?.trim() || 'all',
      prescription,
      sort,
      onlyOffers: searchParams.get('filtro') === 'ofertas',
      onlyByUnit: searchParams.get('filtro') === 'unidad',
    }),
    [searchParams, prescription, sort],
  )

  function handleFiltersChange(next: ProductFilterState) {
    setPrescription(next.prescription)
    setSort(next.sort)

    const updated = new URLSearchParams()
    if (next.query.trim()) {
      updated.set('q', next.query)
    }
    if (next.category !== 'all') {
      updated.set('categoria', next.category)
    }
    if (next.brand && next.brand !== 'all') {
      updated.set('marca', next.brand)
    }
    if (next.subcategory && next.subcategory !== 'all') {
      updated.set('subcategoria', next.subcategory)
    }
    if (next.onlyOffers) {
      updated.set('filtro', 'ofertas')
    } else if (next.onlyByUnit) {
      updated.set('filtro', 'unidad')
    }
    setSearchParams(updated, { replace: true })
  }

  function handleResetFilters() {
    setPrescription('all')
    setSort('featured')
    setSearchParams({}, { replace: true })
  }

  const pageTitle = filters.onlyOffers
    ? 'Ofertas del Mes'
    : filters.onlyByUnit
      ? 'Productos por Unidad'
      : 'Medicamentos y cuidado para tu hogar'

  return (
    <div className="catalog-page">
      <header className="catalog-page__header">
        <div className="container">
          <span className="section-eyebrow">Catálogo Pharma-Wasi</span>
          <h1 className="catalog-page__title">{pageTitle}</h1>
          <p className="catalog-page__subtitle">
            Filtra por categoría, marca, subcategoría, ofertas o descripción con
            precios actualizados en Bolivianos (Bs.).
          </p>
        </div>
      </header>

      <section className="container catalog-page__content">
        <ProductCatalog
          products={products}
          categories={categories}
          filters={filters}
          isLoading={isLoading}
          onRetry={reload}
          onFiltersChange={handleFiltersChange}
          onResetFilters={handleResetFilters}
        />
      </section>
    </div>
  )
}
