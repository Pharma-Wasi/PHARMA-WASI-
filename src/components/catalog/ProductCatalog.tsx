import { useState } from 'react'
import {
  Info,
  MessageCircle,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Tag,
  X,
} from 'lucide-react'
import { useProductCatalog } from '@/hooks/useProductCatalog'
import type {
  CategoryInfo,
  PrescriptionFilter,
  Product,
  ProductCategoryId,
  ProductFilterState,
  ProductSortOption,
} from '@/types'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import { CategoryBar } from './CategoryBar'
import { ProductCard } from './ProductCard'
import './ProductCatalog.css'

const PAGE_SIZE = 24

interface ProductCatalogProps {
  products: Product[]
  categories: CategoryInfo[]
  filters: ProductFilterState
  isLoading?: boolean
  onRetry?: () => void
  onFiltersChange: (next: ProductFilterState) => void
  onResetFilters: () => void
}

const PRESCRIPTION_OPTIONS: ReadonlyArray<{
  value: PrescriptionFilter
  label: string
}> = [
  { value: 'all', label: 'Todos' },
  { value: 'otc', label: 'Venta libre' },
  { value: 'rx', label: 'Con receta' },
]

export function ProductCatalog({
  products,
  categories,
  filters,
  isLoading = false,
  onRetry,
  onFiltersChange,
  onResetFilters,
}: ProductCatalogProps) {
  const {
    filteredProducts,
    categoryCounts,
    availableBrands,
    availableSubcategories,
    hasActiveFilters,
    isOffersFallback,
  } = useProductCatalog(products, filters, categories)

  const filterKey = [
    filters.query,
    filters.category,
    filters.brand ?? 'all',
    filters.subcategory ?? 'all',
    filters.prescription,
    filters.sort,
    String(Boolean(filters.onlyOffers)),
    String(Boolean(filters.onlyByUnit)),
  ].join('|')

  const [pagination, setPagination] = useState<{ key: string; count: number }>({
    key: filterKey,
    count: PAGE_SIZE,
  })
  const visibleCount =
    pagination.key === filterKey ? pagination.count : PAGE_SIZE
  const visibleProducts = filteredProducts.slice(0, visibleCount)
  const remainingCount = Math.max(0, filteredProducts.length - visibleProducts.length)

  function updateField<K extends keyof ProductFilterState>(
    key: K,
    value: ProductFilterState[K],
  ) {
    onFiltersChange({ ...filters, [key]: value })
  }

  function handleShowMore() {
    setPagination({
      key: filterKey,
      count: visibleCount + PAGE_SIZE,
    })
  }

  const whatsappUrl = buildGeneralInquiryUrl('consulta de catálogo')

  return (
    <div className="catalog">
      <div className="catalog__controls">
        <div className="catalog__top-row">
          <div className="catalog__search">
            <Search
              className="catalog__search-icon"
              size={17}
              aria-hidden="true"
            />
            <input
              id="catalog-search-input"
              type="search"
              className="field-input catalog__search-input"
              placeholder="Buscar medicamento, marca, código o descripción…"
              value={filters.query}
              onChange={(event) => updateField('query', event.target.value)}
              aria-label="Buscar en el catálogo de Pharma-Wasi"
            />
            {filters.query && (
              <button
                type="button"
                id="catalog-clear-search"
                className="catalog__search-clear"
                onClick={() => updateField('query', '')}
                aria-label="Limpiar texto de búsqueda"
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="catalog__sort-wrap">
            <label htmlFor="catalog-sort-select" className="sr-only">
              Ordenar productos
            </label>
            <SlidersHorizontal
              className="catalog__sort-icon"
              size={16}
              aria-hidden="true"
            />
            <select
              id="catalog-sort-select"
              className="field-select catalog__sort-select"
              value={filters.sort}
              onChange={(event) =>
                updateField('sort', event.target.value as ProductSortOption)
              }
            >
              <option value="featured">Destacados</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
              <option value="rating">Mejor calificados</option>
              <option value="name-asc">Nombre: A–Z</option>
            </select>
          </div>
        </div>

        <CategoryBar
          categories={categories}
          selectedCategory={filters.category}
          counts={categoryCounts}
          onSelect={(category: ProductCategoryId | 'all') =>
            updateField('category', category)
          }
        />

        <div className="catalog__sub-row">
          <div className="catalog__rx-and-offers">
            <div
              className="catalog__rx-group"
              role="group"
              aria-label="Filtrar por condición de venta"
            >
              {PRESCRIPTION_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  id={`rx-filter-${option.value}`}
                  className={`catalog__rx-btn ${
                    filters.prescription === option.value
                      ? 'catalog__rx-btn--active'
                      : ''
                  }`}
                  aria-pressed={filters.prescription === option.value}
                  onClick={() => updateField('prescription', option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {availableBrands.length > 0 && (
              <div className="catalog__facet-select-wrap">
                <label htmlFor="catalog-brand-select" className="sr-only">
                  Filtrar por marca
                </label>
                <select
                  id="catalog-brand-select"
                  className="field-select catalog__facet-select"
                  value={filters.brand ?? 'all'}
                  onChange={(event) => updateField('brand', event.target.value)}
                >
                  <option value="all">
                    Todas las marcas ({availableBrands.length})
                  </option>
                  {availableBrands.map((brand) => (
                    <option key={brand.name} value={brand.name}>
                      {brand.name} ({brand.count})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {availableSubcategories.length > 0 && (
              <div className="catalog__facet-select-wrap">
                <label htmlFor="catalog-subcategory-select" className="sr-only">
                  Filtrar por subcategoría
                </label>
                <select
                  id="catalog-subcategory-select"
                  className="field-select catalog__facet-select"
                  value={filters.subcategory ?? 'all'}
                  onChange={(event) =>
                    updateField('subcategory', event.target.value)
                  }
                >
                  <option value="all">Todas las subcategorías</option>
                  {availableSubcategories.map((sub) => (
                    <option key={sub.value} value={sub.value}>
                      {sub.label} ({sub.count})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              id="catalog-offers-toggle"
              className={`catalog__offers-btn ${
                filters.onlyOffers ? 'catalog__offers-btn--active' : ''
              }`}
              aria-pressed={Boolean(filters.onlyOffers)}
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  onlyOffers: !filters.onlyOffers,
                  onlyByUnit: !filters.onlyOffers ? false : filters.onlyByUnit,
                })
              }
            >
              <Tag size={13} aria-hidden="true" />
              Solo ofertas
            </button>

            <button
              type="button"
              id="catalog-unit-toggle"
              className={`catalog__offers-btn ${
                filters.onlyByUnit ? 'catalog__offers-btn--active' : ''
              }`}
              aria-pressed={Boolean(filters.onlyByUnit)}
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  onlyByUnit: !filters.onlyByUnit,
                  onlyOffers: !filters.onlyByUnit ? false : filters.onlyOffers,
                })
              }
            >
              <Package size={13} aria-hidden="true" />
              Por unidad
            </button>
          </div>

          <div className="catalog__summary-bar">
            {!isLoading && (
              <p className="catalog__count" aria-live="polite">
                <strong>{filteredProducts.length}</strong>{' '}
                {filteredProducts.length === 1
                  ? 'producto encontrado'
                  : 'productos encontrados'}
              </p>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                id="catalog-reset-filters-btn"
                className="btn btn-ghost btn-sm"
                onClick={onResetFilters}
              >
                <RotateCcw size={14} aria-hidden="true" />
                Limpiar filtros
              </button>
            )}
          </div>
        </div>
      </div>

      {!isLoading && filters.onlyOffers && isOffersFallback && filteredProducts.length > 0 && (
        <div className="catalog__offers-note" role="status">
          <Info size={18} aria-hidden="true" />
          <span>
            Aún no hay descuentos con porcentaje activo; te mostramos productos
            destacados y con precio disponible.
          </span>
        </div>
      )}

      {isLoading ? (
        <div className="catalog__empty" role="status" aria-live="polite">
          <h2 className="catalog__empty-title">Cargando catálogo…</h2>
          <p className="catalog__empty-text">
            Consultando productos y stock actualizado desde Control Facilito.
          </p>
        </div>
      ) : products.length === 0 ? (
        <div className="catalog__empty" role="status">
          <h2 className="catalog__empty-title">
            No pudimos cargar los productos en este momento
          </h2>
          <p className="catalog__empty-text">
            Verifica tu conexión o vuelve a intentarlo en unos segundos. También
            podemos cotizar tu pedido directamente por WhatsApp.
          </p>
          <div className="catalog__empty-actions">
            {onRetry && (
              <button
                type="button"
                id="catalog-retry-btn"
                className="btn btn-primary"
                onClick={onRetry}
              >
                <RefreshCw size={15} aria-hidden="true" />
                Reintentar
              </button>
            )}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              <MessageCircle size={15} aria-hidden="true" />
              Pedir por WhatsApp
            </a>
          </div>
        </div>
      ) : filteredProducts.length > 0 ? (
        <>
          <div className="catalog__grid">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {remainingCount > 0 && (
            <div className="catalog__load-more">
              <button
                type="button"
                id="catalog-load-more-btn"
                className="btn btn-secondary"
                onClick={handleShowMore}
              >
                Mostrar más productos ({remainingCount} restantes)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="catalog__empty" role="status">
          <h2 className="catalog__empty-title">
            No encontramos productos con esos filtros
          </h2>
          <p className="catalog__empty-text">
            Prueba con otro término, como nombre, marca, código o descripción, o
            restablece los filtros para ver todo el catálogo disponible.
          </p>
          <button
            type="button"
            id="catalog-empty-reset-btn"
            className="btn btn-primary"
            onClick={onResetFilters}
          >
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  )
}
