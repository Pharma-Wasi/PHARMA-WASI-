import { useState } from 'react'
import {
  Activity,
  Baby,
  Cross,
  Dumbbell,
  Info,
  LayoutGrid,
  List,
  Pill,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Sun,
  UserCheck,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { WasiEmptyState } from '@/components/common/WasiEmptyState'
import { WhatsAppIcon3D } from '@/components/common/WhatsAppIcon3D'
import { UNIFIED_CATEGORIES, getUnifiedCategoryById } from '@/config/categories'
import type { UnifiedCategoryId } from '@/config/categories'
import { useProductCatalog } from '@/hooks/useProductCatalog'
import type {
  CategoryInfo,
  Product,
  ProductCategoryId,
  ProductFilterState,
  ProductSortOption,
} from '@/types'
import { normalizeSearchText } from '@/utils/format'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import { ProductCard } from './ProductCard'
import './ProductCatalog.css'

const PAGE_SIZE = 24
const INITIAL_BRANDS_LIMIT = 10

const CATEGORY_ICON_MAP: Record<UnifiedCategoryId, LucideIcon> = {
  medicamentos: Pill,
  vitaminas: Sparkles,
  'cuidado-personal': UserCheck,
  dermocosmetica: Sun,
  'mama-y-bebe': Baby,
  'primeros-auxilios': Cross,
  'equipos-medicos': Activity,
  nutricion: Dumbbell,
  'cuidado-bucal': Smile,
}

interface ProductCatalogProps {
  products: Product[]
  categories: CategoryInfo[]
  filters: ProductFilterState
  isLoading?: boolean
  onRetry?: () => void
  onFiltersChange: (next: ProductFilterState) => void
  onResetFilters: () => void
}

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
    hasActiveFilters,
    isOffersFallback,
  } = useProductCatalog(products, filters, categories)

  const selectedBrands = filters.brands ?? []
  const filterKey = [
    filters.query,
    filters.category,
    selectedBrands.join(','),
    filters.subcategory ?? 'all',
    filters.prescription,
    filters.sort,
    String(Boolean(filters.onlyOffers)),
    String(Boolean(filters.onlyFeatured)),
    String(Boolean(filters.onlyByUnit)),
  ].join('|')

  const [pagination, setPagination] = useState<{ key: string; count: number }>({
    key: filterKey,
    count: PAGE_SIZE,
  })
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)
  const [showAllBrands, setShowAllBrands] = useState(false)
  const [brandQuery, setBrandQuery] = useState('')

  const visibleCount =
    pagination.key === filterKey ? pagination.count : PAGE_SIZE
  const visibleProducts = filteredProducts.slice(0, visibleCount)
  const remainingCount = Math.max(
    0,
    filteredProducts.length - visibleProducts.length,
  )

  const normalizedBrandQuery = normalizeSearchText(brandQuery)
  const filteredBrands = normalizedBrandQuery
    ? availableBrands.filter((brand) =>
        normalizeSearchText(brand.name).includes(normalizedBrandQuery),
      )
    : availableBrands
  const displayedBrands =
    normalizedBrandQuery || showAllBrands
      ? filteredBrands
      : filteredBrands.slice(0, INITIAL_BRANDS_LIMIT)
  const hasMoreBrands =
    !normalizedBrandQuery && filteredBrands.length > INITIAL_BRANDS_LIMIT

  function handleCategorySelect(categoryId: ProductCategoryId | 'all') {
    onFiltersChange({ ...filters, category: categoryId })
  }

  function handleToggleBrand(brandName: string) {
    const exists = selectedBrands.includes(brandName)
    const nextBrands = exists
      ? selectedBrands.filter((item) => item !== brandName)
      : [...selectedBrands, brandName]
    onFiltersChange({ ...filters, brands: nextBrands })
  }

  function handleShowMore() {
    setPagination({
      key: filterKey,
      count: visibleCount + PAGE_SIZE,
    })
  }

  const whatsappUrl = buildGeneralInquiryUrl('consulta de catálogo')

  const activeCategoryLabel =
    filters.category !== 'all'
      ? (getUnifiedCategoryById(filters.category)?.name ?? filters.category)
      : null

  const activeChips: Array<{ id: string; label: string; onRemove: () => void }> =
    []

  if (activeCategoryLabel) {
    activeChips.push({
      id: `chip-cat-${filters.category}`,
      label: activeCategoryLabel,
      onRemove: () => onFiltersChange({ ...filters, category: 'all' }),
    })
  }
  for (const brand of selectedBrands) {
    activeChips.push({
      id: `chip-brand-${brand}`,
      label: brand,
      onRemove: () => handleToggleBrand(brand),
    })
  }
  if (filters.query.trim()) {
    activeChips.push({
      id: 'chip-query',
      label: `«${filters.query.trim()}»`,
      onRemove: () => onFiltersChange({ ...filters, query: '' }),
    })
  }
  if (filters.onlyOffers) {
    activeChips.push({
      id: 'chip-offers',
      label: 'Ofertas Especiales',
      onRemove: () => onFiltersChange({ ...filters, onlyOffers: false }),
    })
  }
  if (filters.onlyFeatured) {
    activeChips.push({
      id: 'chip-featured',
      label: 'Destacados',
      onRemove: () => onFiltersChange({ ...filters, onlyFeatured: false }),
    })
  }
  if (filters.onlyByUnit) {
    activeChips.push({
      id: 'chip-unit',
      label: 'Por Unidad',
      onRemove: () => onFiltersChange({ ...filters, onlyByUnit: false }),
    })
  }
  if (filters.prescription === 'otc') {
    activeChips.push({
      id: 'chip-rx-otc',
      label: 'Venta Libre',
      onRemove: () => onFiltersChange({ ...filters, prescription: 'all' }),
    })
  } else if (filters.prescription === 'rx') {
    activeChips.push({
      id: 'chip-rx-rx',
      label: 'Con Receta',
      onRemove: () => onFiltersChange({ ...filters, prescription: 'all' }),
    })
  }

  return (
    <div className="catalog-layout">
      <button
        type="button"
        id="catalog-mobile-filters-toggle"
        className="catalog-mobile-toggle"
        aria-expanded={isMobileFiltersOpen}
        aria-controls="catalog-sidebar"
        onClick={() => setIsMobileFiltersOpen((prev) => !prev)}
      >
        <SlidersHorizontal size={16} aria-hidden="true" />
        Filtros de Búsqueda
        {activeChips.length > 0 && (
          <span className="catalog-mobile-toggle__badge">
            {activeChips.length}
          </span>
        )}
      </button>

      <aside
        id="catalog-sidebar"
        className={`catalog-sidebar ${
          isMobileFiltersOpen ? 'catalog-sidebar--open' : ''
        }`}
        aria-label="Filtros de Búsqueda"
      >
        <div className="catalog-sidebar__header">
          <h2 className="catalog-sidebar__title">Filtros de Búsqueda</h2>
          {hasActiveFilters && (
            <button
              type="button"
              className="catalog-sidebar__clear"
              onClick={() => {
                setBrandQuery('')
                onResetFilters()
              }}
            >
              Limpiar
            </button>
          )}
        </div>

        <fieldset className="catalog-filter-group">
          <legend className="catalog-filter-group__title">Categorías</legend>
          <ul className="catalog-radio-list">
            <li>
              <label
                className={`catalog-radio-row ${
                  filters.category === 'all' ? 'catalog-radio-row--active' : ''
                }`}
              >
                <input
                  type="radio"
                  name="catalog-category"
                  checked={filters.category === 'all'}
                  onChange={() => handleCategorySelect('all')}
                />
                <span className="catalog-radio-row__label">Todos</span>
                <span className="catalog-radio-row__count">
                  {categoryCounts.get('all') ?? products.length}
                </span>
              </label>
            </li>
            {UNIFIED_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICON_MAP[category.id]
              const count = categoryCounts.get(category.id) ?? 0
              const isSelected = filters.category === category.id
              return (
                <li key={category.id}>
                  <label
                    className={`catalog-radio-row ${
                      isSelected ? 'catalog-radio-row--active' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="catalog-category"
                      checked={isSelected}
                      onChange={() => handleCategorySelect(category.id)}
                    />
                    <Icon
                      size={14}
                      className="catalog-radio-row__icon"
                      aria-hidden="true"
                    />
                    <span className="catalog-radio-row__label">
                      {category.shortName}
                    </span>
                    <span className="catalog-radio-row__count">{count}</span>
                  </label>
                </li>
              )
            })}
          </ul>
        </fieldset>

        {availableBrands.length > 0 && (
          <fieldset className="catalog-filter-group">
            <legend className="catalog-filter-group__title">Marcas</legend>

            <div className="catalog-brand-search">
              <Search
                size={14}
                className="catalog-brand-search__icon"
                aria-hidden="true"
              />
              <input
                id="catalog-brand-search-input"
                type="search"
                className="catalog-brand-search__input"
                placeholder="Buscar marca..."
                aria-label="Buscar marca"
                value={brandQuery}
                onChange={(event) => setBrandQuery(event.target.value)}
              />
              {brandQuery.length > 0 && (
                <button
                  type="button"
                  id="catalog-brand-search-clear"
                  className="catalog-brand-search__clear"
                  aria-label="Limpiar búsqueda de marca"
                  onClick={() => setBrandQuery('')}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>

            {displayedBrands.length > 0 ? (
              <ul
                className={`catalog-checkbox-list ${
                  displayedBrands.length > INITIAL_BRANDS_LIMIT
                    ? 'catalog-checkbox-list--scrollable'
                    : ''
                }`}
              >
                {displayedBrands.map((brand) => {
                  const isChecked = selectedBrands.includes(brand.name)
                  return (
                    <li key={brand.name}>
                      <label className="catalog-checkbox-row">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleBrand(brand.name)}
                        />
                        <span className="catalog-checkbox-row__label">
                          {brand.name}
                        </span>
                        <span className="catalog-checkbox-row__count">
                          {brand.count}
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="catalog-brands-empty" role="status">
                No se encontraron marcas para «{brandQuery.trim()}».
              </p>
            )}

            {hasMoreBrands && (
              <button
                type="button"
                className="catalog-more-brands-btn"
                onClick={() => setShowAllBrands((prev) => !prev)}
              >
                {showAllBrands
                  ? 'Ver menos marcas'
                  : `Ver más marcas (${filteredBrands.length - INITIAL_BRANDS_LIMIT})`}
              </button>
            )}
          </fieldset>
        )}
      </aside>

      <div className="catalog-main">
        <div className="catalog-toolbar">
          <div className="catalog-chips">
            {activeChips.length > 0 ? (
              activeChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  id={chip.id}
                  className="catalog-chip"
                  onClick={chip.onRemove}
                  aria-label={`Quitar filtro ${chip.label}`}
                >
                  <span>{chip.label}</span>
                  <X size={13} aria-hidden="true" />
                </button>
              ))
            ) : (
              !isLoading && (
                <p className="catalog-count" aria-live="polite">
                  <strong>{filteredProducts.length}</strong>{' '}
                  {filteredProducts.length === 1
                    ? 'producto encontrado'
                    : 'productos encontrados'}
                </p>
              )
            )}
          </div>

          <div className="catalog-toolbar__right">
            <label htmlFor="catalog-sort-select" className="catalog-sort-label">
              Ordenar por:
            </label>
            <select
              id="catalog-sort-select"
              className="catalog-sort-select"
              value={filters.sort}
              onChange={(event) =>
                onFiltersChange({
                  ...filters,
                  sort: event.target.value as ProductSortOption,
                })
              }
            >
              <option value="featured">Destacados</option>
              <option value="price-asc">Menor precio</option>
              <option value="price-desc">Mayor precio</option>
              <option value="name-asc">A - Z</option>
            </select>

            <div
              className="catalog-view-toggle"
              role="group"
              aria-label="Modo de visualización"
            >
              <button
                type="button"
                id="catalog-view-grid"
                className={`catalog-view-btn ${
                  viewMode === 'grid' ? 'catalog-view-btn--active' : ''
                }`}
                aria-pressed={viewMode === 'grid'}
                aria-label="Vista en cuadrícula"
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                id="catalog-view-list"
                className={`catalog-view-btn ${
                  viewMode === 'list' ? 'catalog-view-btn--active' : ''
                }`}
                aria-pressed={viewMode === 'list'}
                aria-label="Vista en lista"
                onClick={() => setViewMode('list')}
              >
                <List size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {!isLoading &&
          filters.onlyOffers &&
          isOffersFallback &&
          filteredProducts.length > 0 && (
            <div className="catalog__offers-note" role="status">
              <Info size={17} aria-hidden="true" />
              <span>
                Aún no hay descuentos con porcentaje activo; te mostramos
                productos destacados y con precio disponible.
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
              Verifica tu conexión o vuelve a intentarlo en unos segundos.
              También podemos cotizar tu pedido directamente por WhatsApp.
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
                <WhatsAppIcon3D size={20} />
                Pedir por WhatsApp
              </a>
            </div>
          </div>
        ) : filteredProducts.length > 0 ? (
          <>
            <div
              className={`catalog__grid ${
                viewMode === 'list' ? 'catalog__grid--list' : ''
              }`}
            >
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  variant="catalog"
                  viewMode={viewMode}
                />
              ))}
            </div>

            {remainingCount > 0 && (
              <div className="catalog__load-more">
                <button
                  type="button"
                  id="catalog-load-more-btn"
                  className="catalog__load-more-btn"
                  onClick={handleShowMore}
                >
                  Mostrar más productos
                </button>
              </div>
            )}
          </>
        ) : (
          <WasiEmptyState
            searchTerm={filters.query.trim() || undefined}
            whatsappTopic={
              !filters.query.trim()
                ? (() => {
                    const parts: string[] = []
                    if (filters.category !== 'all') {
                      const cat = getUnifiedCategoryById(filters.category)
                      parts.push(`categoría "${cat?.name ?? filters.category}"`)
                    }
                    if (selectedBrands.length > 0) {
                      parts.push(`marca "${selectedBrands.join(', ')}"`)
                    }
                    if (parts.length > 0) {
                      return `estoy buscando productos de ${parts.join(' y ')} que no aparecieron en el catálogo web. ¿Me pueden ayudar a verificar disponibilidad?`
                    }
                    return undefined
                  })()
                : undefined
            }
            secondaryLabel={
              filters.query.trim() ? 'Limpiar búsqueda' : 'Ver catálogo completo'
            }
            onSecondaryClick={onResetFilters}
            secondaryButtonId="catalog-empty-reset-btn"
            variant="card"
          />
        )}
      </div>
    </div>
  )
}
