import { useMemo, useState } from 'react'
import type { SyntheticEvent } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import {
  UNIFIED_CATEGORIES,
  getUnifiedCategoryById,
} from '@/config/categories'
import type { UnifiedCategoryId } from '@/config/categories'
import {
  countPendingControlChanges,
  evaluateProductWithControls,
  resetProductRuleInControls,
  updateProductRuleInControls,
} from '@/config/catalogControls'
import type {
  CatalogControlsFile,
  EvaluatedProductControl,
  ProductVisibilityReason,
} from '@/config/catalogControls'
import type { Product } from '@/types'
import { formatCurrency, normalizeSearchText } from '@/utils/format'
import './AdminCatalogTab.css'

const PAGE_SIZE = 30
const FALLBACK_IMAGE = '/images/cat-medicamentos.jpg'

type AdminStatusFilter =
  | 'all'
  | 'hidden-manual'
  | 'zero-stock'
  | 'category-edited'
  | 'stock-override'
  | 'unsaved'

const STATUS_FILTERS: ReadonlyArray<{ id: AdminStatusFilter; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'hidden-manual', label: 'Ocultos manualmente' },
  { id: 'zero-stock', label: 'Stock 0' },
  { id: 'category-edited', label: 'Categoría editada' },
  { id: 'stock-override', label: 'Con stock forzado' },
  { id: 'unsaved', label: 'Cambios sin guardar' },
]

export interface AdminSaveStatus {
  kind: 'idle' | 'success' | 'error' | 'conflict'
  message?: string
  commitSha?: string | null
}

interface AdminCatalogTabProps {
  products: Product[]
  savedControls: CatalogControlsFile
  draftControls: CatalogControlsFile
  isLoading: boolean
  isSaving: boolean
  saveStatus: AdminSaveStatus
  onDraftChange: (next: CatalogControlsFile) => void
  onDiscard: () => void
  onSave: () => void
  onReload: () => void
}

function handleImgError(event: SyntheticEvent<HTMLImageElement>): void {
  const img = event.currentTarget
  if (img.dataset.fallbackApplied === 'true') return
  img.dataset.fallbackApplied = 'true'
  img.src = FALLBACK_IMAGE
}

function getVisibilityBadge(visibility: ProductVisibilityReason): {
  label: string
  className: string
} {
  switch (visibility) {
    case 'hidden-manual':
      return {
        label: 'Oculto manualmente',
        className: 'admin-badge--manual',
      }
    case 'hidden-zero-stock':
      return {
        label: 'Oculto por stock 0',
        className: 'admin-badge--auto',
      }
    case 'hidden-zero-price':
      return {
        label: 'Oculto por precio 0',
        className: 'admin-badge--price',
      }
    case 'visible':
    default:
      return {
        label: 'Visible en web',
        className: 'admin-badge--visible',
      }
  }
}

function parseTriStateBoolean(value: string): boolean | null {
  if (value === 'yes') return true
  if (value === 'no') return false
  return null
}

function toTriStateValue(value: boolean | null | undefined): string {
  if (value === true) return 'yes'
  if (value === false) return 'no'
  return 'auto'
}

export function AdminCatalogTab({
  products,
  savedControls,
  draftControls,
  isLoading,
  isSaving,
  saveStatus,
  onDraftChange,
  onDiscard,
  onSave,
  onReload,
}: AdminCatalogTabProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<AdminStatusFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState<UnifiedCategoryId | 'all'>('all')
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE)
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set())

  const pendingChanges = useMemo(
    () => countPendingControlChanges(savedControls, draftControls),
    [savedControls, draftControls],
  )

  const evaluatedItems = useMemo<EvaluatedProductControl<Product>[]>(
    () =>
      products.map((product) =>
        evaluateProductWithControls(product, draftControls),
      ),
    [products, draftControls],
  )

  const stats = useMemo(() => {
    let visible = 0
    let hiddenManual = 0
    let hiddenAuto = 0
    let categoryEdited = 0

    for (const item of evaluatedItems) {
      if (item.isVisible) visible += 1
      if (item.visibility === 'hidden-manual') hiddenManual += 1
      if (
        item.visibility === 'hidden-zero-stock' ||
        item.visibility === 'hidden-zero-price'
      ) {
        hiddenAuto += 1
      }
      if (item.categoryModified) categoryEdited += 1
    }

    return {
      total: evaluatedItems.length,
      visible,
      hiddenManual,
      hiddenAuto,
      categoryEdited,
    }
  }, [evaluatedItems])

  const filteredItems = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchQuery)

    return evaluatedItems.filter((item) => {
      if (categoryFilter !== 'all' && item.effectiveCategory !== categoryFilter) {
        return false
      }

      if (statusFilter === 'hidden-manual' && item.rule?.hidden !== true) {
        return false
      }
      if (statusFilter === 'zero-stock' && item.product.stock > 0) {
        return false
      }
      if (statusFilter === 'category-edited' && !item.categoryModified) {
        return false
      }
      if (statusFilter === 'stock-override' && item.stockOverride === null) {
        return false
      }
      if (
        statusFilter === 'unsaved' &&
        !pendingChanges.changedProductIds.has(item.product.id)
      ) {
        return false
      }

      if (normalizedQuery) {
        const haystack = normalizeSearchText(
          [
            item.product.name,
            item.product.id,
            item.product.code ?? '',
            item.product.barcode ?? '',
            item.product.brand ?? '',
          ].join(' '),
        )
        if (!haystack.includes(normalizedQuery)) {
          return false
        }
      }

      return true
    })
  }, [
    evaluatedItems,
    categoryFilter,
    statusFilter,
    searchQuery,
    pendingChanges.changedProductIds,
  ])

  const visibleItems = filteredItems.slice(0, visibleLimit)
  const remainingCount = Math.max(0, filteredItems.length - visibleItems.length)

  function toggleExpanded(productId: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(productId)) {
        next.delete(productId)
      } else {
        next.add(productId)
      }
      return next
    })
  }

  function handleGlobalRuleToggle(
    key: 'hideZeroStock' | 'hideZeroPrice',
    value: boolean,
  ) {
    onDraftChange({
      ...draftControls,
      globalRules: {
        ...draftControls.globalRules,
        [key]: value,
      },
    })
  }

  function handleCategoryChange(
    item: EvaluatedProductControl<Product>,
    nextCategory: UnifiedCategoryId,
  ) {
    const overrideValue =
      nextCategory === item.baseCategory ? null : nextCategory
    onDraftChange(
      updateProductRuleInControls(draftControls, item.product.id, {
        category: overrideValue,
      }),
    )
  }

  function handleVisibilityToggle(
    productId: string,
    makeVisible: boolean,
  ) {
    onDraftChange(
      updateProductRuleInControls(draftControls, productId, {
        hidden: !makeVisible,
      }),
    )
  }

  function handleStockOverrideChange(productId: string, rawValue: string) {
    const trimmed = rawValue.trim()
    if (!trimmed) {
      onDraftChange(
        updateProductRuleInControls(draftControls, productId, {
          stockOverride: null,
        }),
      )
      return
    }
    const parsed = Number(trimmed)
    if (!Number.isFinite(parsed) || parsed < 0) return
    onDraftChange(
      updateProductRuleInControls(draftControls, productId, {
        stockOverride: Math.floor(parsed),
      }),
    )
  }

  const lastSavedText = savedControls.updatedAt
    ? `Último guardado: ${new Date(savedControls.updatedAt).toLocaleString(
        'es-BO',
        { dateStyle: 'short', timeStyle: 'short' },
      )}${savedControls.updatedBy ? ` por ${savedControls.updatedBy}` : ''}`
    : 'Aún sin cambios publicados desde el panel.'

  return (
    <div className="admin-catalog">
      <div className="admin-info-banner" role="note">
        <Info size={18} aria-hidden="true" />
        <div>
          <strong>Independencia total de Control Facilito:</strong> Los cambios
          que realices aquí se guardan únicamente en la web de Pharma-Wasi
          (archivo <code>src/data/catalog-controls.json</code>) y nunca
          modifican ni envían información a tu punto de venta.
        </div>
      </div>

      {saveStatus.kind === 'success' && (
        <div className="admin-alert admin-alert--success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <div className="admin-alert__body">
            <strong>
              {saveStatus.message ??
                'Guardado en GitHub correctamente. Vercel actualizará la tienda pública automáticamente en ~1 minuto.'}
            </strong>
            {saveStatus.commitSha && (
              <span className="admin-alert__meta">
                Commit: <code>{saveStatus.commitSha.slice(0, 7)}</code>
              </span>
            )}
          </div>
        </div>
      )}

      {(saveStatus.kind === 'error' || saveStatus.kind === 'conflict') && (
        <div
          className={`admin-alert ${
            saveStatus.kind === 'conflict'
              ? 'admin-alert--warning'
              : 'admin-alert--error'
          }`}
          role="alert"
        >
          <AlertTriangle size={18} aria-hidden="true" />
          <div className="admin-alert__body">
            <strong>{saveStatus.message}</strong>
          </div>
          {saveStatus.kind === 'conflict' && (
            <button
              type="button"
              id="admin-conflict-reload-btn"
              className="btn btn-secondary btn-sm"
              onClick={onReload}
              disabled={isSaving}
            >
              <RefreshCw size={14} aria-hidden="true" />
              Recargar desde GitHub
            </button>
          )}
        </div>
      )}

      <section
        className="admin-card admin-rules-card"
        aria-labelledby="admin-global-rules-heading"
      >
        <div className="admin-rules-card__header">
          <div>
            <h2 id="admin-global-rules-heading" className="admin-card__title">
              Reglas Globales Automáticas
            </h2>
            <p className="admin-card__subtitle">{lastSavedText}</p>
          </div>
          <button
            type="button"
            id="admin-refresh-data-btn"
            className="btn btn-secondary btn-sm"
            onClick={onReload}
            disabled={isLoading || isSaving}
          >
            <RefreshCw size={14} aria-hidden="true" />
            Recargar
          </button>
        </div>

        <div className="admin-rules-grid">
          <label
            htmlFor="admin-rule-hide-zero-stock"
            className="admin-rule-toggle"
          >
            <span className="admin-rule-toggle__copy">
              <strong>Ocultar automáticamente productos con stock 0</strong>
              <span>
                Los productos con stock efectivo 0 desaparecen de la tienda
                pública (puedes forzar stock manual en cada producto).
              </span>
            </span>
            <input
              id="admin-rule-hide-zero-stock"
              type="checkbox"
              className="admin-switch"
              checked={draftControls.globalRules.hideZeroStock}
              onChange={(event) =>
                handleGlobalRuleToggle('hideZeroStock', event.target.checked)
              }
            />
          </label>

          <label
            htmlFor="admin-rule-hide-zero-price"
            className="admin-rule-toggle"
          >
            <span className="admin-rule-toggle__copy">
              <strong>Ocultar automáticamente productos con precio 0</strong>
              <span>
                Evita mostrar productos sin precio de venta cargado en Control
                Facilito.
              </span>
            </span>
            <input
              id="admin-rule-hide-zero-price"
              type="checkbox"
              className="admin-switch"
              checked={draftControls.globalRules.hideZeroPrice}
              onChange={(event) =>
                handleGlobalRuleToggle('hideZeroPrice', event.target.checked)
              }
            />
          </label>
        </div>
      </section>

      <section className="admin-stats" aria-label="Resumen de catálogo">
        <div className="admin-stat-card">
          <span className="admin-stat-card__label">Total en Control Facilito</span>
          <strong className="admin-stat-card__value">{stats.total}</strong>
        </div>
        <div className="admin-stat-card admin-stat-card--visible">
          <span className="admin-stat-card__label">Visibles en web</span>
          <strong className="admin-stat-card__value">{stats.visible}</strong>
        </div>
        <div className="admin-stat-card admin-stat-card--manual">
          <span className="admin-stat-card__label">Ocultos manualmente</span>
          <strong className="admin-stat-card__value">{stats.hiddenManual}</strong>
        </div>
        <div className="admin-stat-card admin-stat-card--auto">
          <span className="admin-stat-card__label">Ocultos por regla automática</span>
          <strong className="admin-stat-card__value">{stats.hiddenAuto}</strong>
        </div>
        <div className="admin-stat-card admin-stat-card--category">
          <span className="admin-stat-card__label">Categorías modificadas</span>
          <strong className="admin-stat-card__value">{stats.categoryEdited}</strong>
        </div>
      </section>

      <section className="admin-card admin-filters-card" aria-label="Filtros">
        <div className="admin-filters-top">
          <div className="admin-search">
            <Search size={16} className="admin-search__icon" aria-hidden="true" />
            <input
              id="admin-product-search"
              type="search"
              className="admin-search__input"
              placeholder="Buscar por nombre, ID, SKU o marca..."
              aria-label="Buscar productos"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value)
                setVisibleLimit(PAGE_SIZE)
              }}
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                className="admin-search__clear"
                aria-label="Limpiar búsqueda"
                onClick={() => {
                  setSearchQuery('')
                  setVisibleLimit(PAGE_SIZE)
                }}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            id="admin-category-filter"
            className="admin-select"
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value as UnifiedCategoryId | 'all')
              setVisibleLimit(PAGE_SIZE)
            }}
          >
            <option value="all">Todas las categorías</option>
            {UNIFIED_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-status-pills" role="group" aria-label="Filtros de estado">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={`admin-pill ${
                statusFilter === filter.id ? 'admin-pill--active' : ''
              }`}
              onClick={() => {
                setStatusFilter(filter.id)
                setVisibleLimit(PAGE_SIZE)
              }}
            >
              {filter.label}
              {filter.id === 'unsaved' && pendingChanges.changedProductIds.size > 0
                ? ` (${pendingChanges.changedProductIds.size})`
                : ''}
            </button>
          ))}
        </div>

        <p className="admin-results-count" aria-live="polite">
          Mostrando <strong>{visibleItems.length}</strong> de{' '}
          <strong>{filteredItems.length}</strong> productos
        </p>
      </section>

      {isLoading ? (
        <div className="admin-empty" role="status">
          <p className="admin-empty__title">Cargando catálogo completo…</p>
          <p className="admin-empty__text">
            Consultando productos de Control Facilito y controles vigentes en
            GitHub.
          </p>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="admin-empty" role="status">
          <p className="admin-empty__title">
            No se encontraron productos con estos filtros
          </p>
          <p className="admin-empty__text">
            Ajusta tu búsqueda o limpia los filtros para ver todo el inventario.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearchQuery('')
              setStatusFilter('all')
              setCategoryFilter('all')
            }}
          >
            Mostrar todos
          </button>
        </div>
      ) : (
        <div className="admin-product-list">
          {visibleItems.map((item) => {
            const { product, rule } = item
            const badge = getVisibilityBadge(item.visibility)
            const isExpanded = expandedIds.has(product.id)
            const isUnsaved = pendingChanges.changedProductIds.has(product.id)
            const isManuallyHidden = rule?.hidden === true
            const baseCatName =
              getUnifiedCategoryById(item.baseCategory)?.shortName ??
              item.baseCategory
            const skuLabel = product.code || product.barcode || ''

            return (
              <article
                key={product.id}
                className={`admin-product-card ${
                  !item.isVisible ? 'admin-product-card--hidden' : ''
                } ${isUnsaved ? 'admin-product-card--unsaved' : ''}`}
              >
                <div className="admin-product-card__main">
                  <div className="admin-product-card__identity">
                    <img
                      src={product.image || FALLBACK_IMAGE}
                      alt={product.name}
                      width={56}
                      height={56}
                      loading="lazy"
                      className="admin-product-card__thumb"
                      onError={handleImgError}
                    />
                    <div className="admin-product-card__info">
                      <div className="admin-product-card__badges">
                        <span className={`admin-badge ${badge.className}`}>
                          {badge.label}
                        </span>
                        {item.categoryModified && (
                          <span className="admin-badge admin-badge--cat">
                            Categoría editada
                          </span>
                        )}
                        {item.stockOverride !== null && (
                          <span className="admin-badge admin-badge--stock">
                            Stock web: {item.stockOverride}
                          </span>
                        )}
                        {isUnsaved && (
                          <span className="admin-badge admin-badge--unsaved">
                            Sin guardar
                          </span>
                        )}
                      </div>
                      <h3 className="admin-product-card__name">
                        {product.name}
                      </h3>
                      <div className="admin-product-card__meta">
                        <span>ID: {product.id}</span>
                        {skuLabel && <span>SKU: {skuLabel}</span>}
                        <span>{formatCurrency(product.price)}</span>
                        <span>Stock CF: {product.stock}</span>
                      </div>
                    </div>
                  </div>

                  <div className="admin-product-card__controls">
                    <label
                      htmlFor={`admin-vis-${product.id}`}
                      className="admin-vis-switch"
                      title={
                        isManuallyHidden
                          ? 'Oculto manualmente en la web'
                          : 'Permitir que se muestre en la web'
                      }
                    >
                      <span className="admin-vis-switch__label">
                        {isManuallyHidden ? 'Oculto' : 'Visible'}
                      </span>
                      <input
                        id={`admin-vis-${product.id}`}
                        type="checkbox"
                        className="admin-switch"
                        checked={!isManuallyHidden}
                        onChange={(event) =>
                          handleVisibilityToggle(
                            product.id,
                            event.target.checked,
                          )
                        }
                      />
                    </label>

                    <select
                      aria-label={`Categoría de ${product.name}`}
                      className="admin-select admin-select--compact"
                      value={item.effectiveCategory}
                      onChange={(event) =>
                        handleCategoryChange(
                          item,
                          event.target.value as UnifiedCategoryId,
                        )
                      }
                    >
                      {UNIFIED_CATEGORIES.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      className="admin-adv-btn"
                      aria-expanded={isExpanded}
                      onClick={() => toggleExpanded(product.id)}
                    >
                      <SlidersHorizontal size={14} aria-hidden="true" />
                      <span>Ajustes avanzados</span>
                      {isExpanded ? (
                        <ChevronUp size={14} aria-hidden="true" />
                      ) : (
                        <ChevronDown size={14} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="admin-product-card__advanced">
                    <div className="admin-adv-grid">
                      <div className="admin-adv-field">
                        <label
                          htmlFor={`admin-stock-${product.id}`}
                          className="admin-adv-field__label"
                        >
                          Stock manual en web
                        </label>
                        <input
                          id={`admin-stock-${product.id}`}
                          type="number"
                          min={0}
                          step={1}
                          className="admin-adv-input"
                          placeholder={`Usar Control Facilito (${product.stock})`}
                          value={
                            item.stockOverride !== null
                              ? String(item.stockOverride)
                              : ''
                          }
                          onChange={(event) =>
                            handleStockOverrideChange(
                              product.id,
                              event.target.value,
                            )
                          }
                        />
                      </div>

                      <div className="admin-adv-field">
                        <label
                          htmlFor={`admin-featured-${product.id}`}
                          className="admin-adv-field__label"
                        >
                          Destacado en portada
                        </label>
                        <select
                          id={`admin-featured-${product.id}`}
                          className="admin-adv-input"
                          value={toTriStateValue(rule?.featured)}
                          onChange={(event) =>
                            onDraftChange(
                              updateProductRuleInControls(
                                draftControls,
                                product.id,
                                {
                                  featured: parseTriStateBoolean(
                                    event.target.value,
                                  ),
                                },
                              ),
                            )
                          }
                        >
                          <option value="auto">Automático</option>
                          <option value="yes">Sí (destacado)</option>
                          <option value="no">No</option>
                        </select>
                      </div>

                      <div className="admin-adv-field">
                        <label
                          htmlFor={`admin-offer-${product.id}`}
                          className="admin-adv-field__label"
                        >
                          Oferta Especial
                        </label>
                        <select
                          id={`admin-offer-${product.id}`}
                          className="admin-adv-input"
                          value={toTriStateValue(rule?.specialOffer)}
                          onChange={(event) =>
                            onDraftChange(
                              updateProductRuleInControls(
                                draftControls,
                                product.id,
                                {
                                  specialOffer: parseTriStateBoolean(
                                    event.target.value,
                                  ),
                                },
                              ),
                            )
                          }
                        >
                          <option value="auto">Automático</option>
                          <option value="yes">Sí (mostrar en Ofertas)</option>
                          <option value="no">No</option>
                        </select>
                      </div>

                      <div className="admin-adv-field admin-adv-field--wide">
                        <label
                          htmlFor={`admin-note-${product.id}`}
                          className="admin-adv-field__label"
                        >
                          Nota interna (no visible para clientes)
                        </label>
                        <input
                          id={`admin-note-${product.id}`}
                          type="text"
                          maxLength={400}
                          className="admin-adv-input"
                          placeholder="Ej. Sin stock físico hasta el lunes, revisar categoría..."
                          value={rule?.note ?? ''}
                          onChange={(event) =>
                            onDraftChange(
                              updateProductRuleInControls(
                                draftControls,
                                product.id,
                                { note: event.target.value },
                              ),
                            )
                          }
                        />
                      </div>
                    </div>

                    <div className="admin-adv-footer">
                      <span className="admin-adv-hint">
                        Categoría base (mapa/API):{' '}
                        <strong>{baseCatName}</strong>
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={!rule}
                        onClick={() =>
                          onDraftChange(
                            resetProductRuleInControls(
                              draftControls,
                              product.id,
                            ),
                          )
                        }
                      >
                        <RotateCcw size={14} aria-hidden="true" />
                        Restablecer a Control Facilito
                      </button>
                    </div>
                  </div>
                )}
              </article>
            )
          })}

          {remainingCount > 0 && (
            <div className="admin-load-more">
              <button
                type="button"
                id="admin-load-more-btn"
                className="btn btn-secondary"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
              >
                Mostrar más productos ({remainingCount} restantes)
              </button>
            </div>
          )}
        </div>
      )}

      {pendingChanges.total > 0 && (
        <div
          className="admin-batch-bar"
          role="region"
          aria-label="Cambios pendientes por publicar"
        >
          <div className="admin-batch-bar__inner">
            <span className="admin-batch-bar__count">
              <strong>
                {pendingChanges.total}{' '}
                {pendingChanges.total === 1
                  ? 'cambio sin publicar'
                  : 'cambios sin publicar'}
              </strong>
              <span className="admin-batch-bar__hint">
                Se guardará en 1 solo commit a GitHub
              </span>
            </span>

            <div className="admin-batch-bar__actions">
              <button
                type="button"
                id="admin-discard-btn"
                className="btn btn-secondary btn-sm"
                disabled={isSaving}
                onClick={onDiscard}
              >
                Descartar
              </button>
              <button
                type="button"
                id="admin-save-publish-btn"
                className="btn btn-primary btn-sm"
                disabled={isSaving}
                onClick={onSave}
              >
                <Save size={15} aria-hidden="true" />
                {isSaving
                  ? 'Publicando…'
                  : 'Guardar y publicar en la web'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
