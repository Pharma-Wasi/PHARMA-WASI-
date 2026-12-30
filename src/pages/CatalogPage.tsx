import { useMemo, useState } from 'react'
import { ChevronRight, FileText, MapPin, MessageCircle } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { ProductCatalog } from '@/components/catalog/ProductCatalog'
import { APP_CONFIG } from '@/config/app.config'
import { useCatalogData } from '@/hooks/useCatalogData'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { usePrescriptionModal } from '@/hooks/usePrescriptionModal'
import type {
  PrescriptionFilter,
  ProductCategoryId,
  ProductFilterState,
  ProductSortOption,
} from '@/types'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './CatalogPage.css'

function parseCategoryParam(raw: string | null): ProductCategoryId | 'all' {
  const trimmed = raw?.trim().toLowerCase()
  if (!trimmed) return 'all'
  return trimmed
}

function parsePrescriptionParam(raw: string | null): PrescriptionFilter {
  const trimmed = raw?.trim().toLowerCase()
  if (trimmed === 'otc' || trimmed === 'rx') return trimmed
  return 'all'
}

function parseBrandsParam(params: URLSearchParams): string[] {
  const values = params.getAll('marca')
  const parsed: string[] = []
  for (const value of values) {
    for (const part of value.split(',')) {
      const trimmed = part.trim()
      if (trimmed && !parsed.includes(trimmed)) {
        parsed.push(trimmed)
      }
    }
  }
  return parsed
}

export default function CatalogPage() {
  useDocumentMeta({
    title: `Catálogo Pharma-Wasi | ${APP_CONFIG.name}`,
    description:
      'Filtra por categoría, marca o descripción con precios actualizados en bolivianos (Bs.) en Pharma-Wasi, Sacaba y Cochabamba.',
  })

  const [searchParams, setSearchParams] = useSearchParams()
  const [sort, setSort] = useState<ProductSortOption>('featured')
  const { openModal } = usePrescriptionModal()

  const { products, categories, isLoading, reload } = useCatalogData()
  const whatsappUrl = buildGeneralInquiryUrl('un pedido rápido')

  const filters: ProductFilterState = useMemo(
    () => ({
      query: searchParams.get('q') ?? '',
      category: parseCategoryParam(searchParams.get('categoria')),
      brands: parseBrandsParam(searchParams),
      subcategory: searchParams.get('subcategoria')?.trim() || 'all',
      prescription: parsePrescriptionParam(searchParams.get('receta')),
      sort,
      onlyOffers: searchParams.get('filtro') === 'ofertas',
      onlyByUnit: searchParams.get('filtro') === 'unidad',
      onlyFeatured: searchParams.get('destacados') === '1',
    }),
    [searchParams, sort],
  )

  function handleFiltersChange(next: ProductFilterState) {
    setSort(next.sort)

    const updated = new URLSearchParams()
    if (next.query.trim()) {
      updated.set('q', next.query.trim())
    }
    if (next.category !== 'all') {
      updated.set('categoria', next.category)
    }
    if (next.brands && next.brands.length > 0) {
      updated.set('marca', next.brands.join(','))
    }
    if (next.subcategory && next.subcategory !== 'all') {
      updated.set('subcategoria', next.subcategory)
    }
    if (next.prescription !== 'all') {
      updated.set('receta', next.prescription)
    }
    if (next.onlyOffers) {
      updated.set('filtro', 'ofertas')
    } else if (next.onlyByUnit) {
      updated.set('filtro', 'unidad')
    }
    if (next.onlyFeatured) {
      updated.set('destacados', '1')
    }
    setSearchParams(updated, { replace: true })
  }

  function handleResetFilters() {
    setSort('featured')
    setSearchParams({}, { replace: true })
  }

  return (
    <div className="catalog-page">
      <div className="container">
        <nav className="page-breadcrumb" aria-label="Ruta de navegación">
          <Link to="/" className="page-breadcrumb__link">
            Inicio
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="page-breadcrumb__current" aria-current="page">
            Catálogo Pharma-Wasi
          </span>
        </nav>

        <header className="catalog-page__header">
          <h1 className="catalog-page__title">
            Medicamentos y cuidado para tu hogar
          </h1>
          <p className="catalog-page__subtitle">
            Filtra por categoría, marca o descripción con precios actualizados
            en bolivianos (Bs.).
          </p>

          <div
            className="catalog-info-strip"
            aria-label="Información útil para tu pedido"
          >
            <button
              type="button"
              id="catalog-info-rx-btn"
              className="catalog-info-strip__item catalog-info-strip__btn"
              onClick={openModal}
            >
              <FileText
                size={16}
                className="catalog-info-strip__icon--orange"
                aria-hidden="true"
              />
              <span>
                ¿Tienes receta médica? Súbela aquí y preparamos tu pedido
              </span>
            </button>

            <span className="catalog-info-strip__sep" aria-hidden="true" />

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="catalog-info-strip__item catalog-info-strip__wa"
            >
              <MessageCircle
                size={16}
                className="catalog-info-strip__icon--green"
                aria-hidden="true"
              />
              <span>
                Pedidos rápidos por WhatsApp:{' '}
                <strong>{APP_CONFIG.whatsappDisplay}</strong>
              </span>
            </a>

            <span className="catalog-info-strip__sep" aria-hidden="true" />

            <div className="catalog-info-strip__item">
              <MapPin
                size={16}
                className="catalog-info-strip__icon--orange"
                aria-hidden="true"
              />
              <span>Sacaba y Cochabamba | Envíos a domicilio</span>
            </div>
          </div>
        </header>

        <section className="catalog-page__content">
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
    </div>
  )
}
