import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCatalog } from '@/components/catalog/ProductCatalog'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { getAllProducts, getCategories } from '@/services/product.service'
import { PRODUCT_CATEGORY_IDS } from '@/types'
import type {
  PrescriptionFilter,
  ProductCategoryId,
  ProductFilterState,
  ProductSortOption,
} from '@/types'
import './CatalogPage.css'

function parseCategoryParam(raw: string | null): ProductCategoryId | 'all' {
  if (!raw) return 'all'
  return PRODUCT_CATEGORY_IDS.includes(raw as ProductCategoryId)
    ? (raw as ProductCategoryId)
    : 'all'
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
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])

  useEffect(() => {
    let active = true

    Promise.all([getAllProducts(), getCategories()]).then(
      ([loadedProducts, loadedCategories]) => {
        if (!active) return
        setProducts(Array.isArray(loadedProducts) ? loadedProducts : [])
        setCategories(Array.isArray(loadedCategories) ? loadedCategories : [])
      },
    )

    return () => {
      active = false
    }
  }, [])

  const filters: ProductFilterState = useMemo(
    () => ({
      query: searchParams.get('q') ?? '',
      category: parseCategoryParam(searchParams.get('categoria')),
      prescription,
      sort,
      onlyOffers: searchParams.get('filtro') === 'ofertas',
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
    if (next.onlyOffers) {
      updated.set('filtro', 'ofertas')
    }
    setSearchParams(updated, { replace: true })
  }

  function handleResetFilters() {
    setPrescription('all')
    setSort('featured')
    setSearchParams({}, { replace: true })
  }

  return (
    <div className="catalog-page">
      <header className="catalog-page__header">
        <div className="container">
          <span className="section-eyebrow">Catálogo Pharma-Wasi</span>
          <h1 className="catalog-page__title">
            {filters.onlyOffers
              ? 'Ofertas del Mes'
              : 'Medicamentos y cuidado para tu hogar'}
          </h1>
          <p className="catalog-page__subtitle">
            Filtra por categoría, ofertas, condición de venta o principio activo
            con precios actualizados en Bolivianos (Bs.).
          </p>
        </div>
      </header>

      <section className="container catalog-page__content">
        <ProductCatalog
          products={products}
          categories={categories}
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onResetFilters={handleResetFilters}
        />
      </section>
    </div>
  )
}
