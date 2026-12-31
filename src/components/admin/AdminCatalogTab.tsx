import { useEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent, SyntheticEvent } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Star,
  Tag,
  X,
} from 'lucide-react'
import { AdminProductDrawer } from '@/components/admin/AdminProductDrawer'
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
  ProductControlEntry,
  ProductVisibilityReason,
} from '@/config/catalogControls'
import type { Product } from '@/types'
import {
  bulkResetProductRules,
  bulkSetCategory,
  bulkSetFeatured,
  bulkSetSpecialOffer,
  bulkSetVisibility,
  computeRangeSelection,
  isEffectiveSpecialOffer,
  isProductBaseSpecialOffer,
} from '@/utils/adminBulkActions'
import { formatCurrency, normalizeSearchText } from '@/utils/format'
import './AdminCatalogTab.css'

const FALLBACK_IMAGE = '/images/cat-medicamentos.jpg'
const VIEW_MODE_STORAGE_KEY = 'pharma_wasi_admin_view_mode'
const PAGE_SIZE_STORAGE_KEY = 'pharma_wasi_admin_page_size'
const PAGE_SIZE_OPTIONS = [24, 48, 96] as const
const BULK_RESET_CONFIRM_THRESHOLD = 5

type AdminViewMode = 'grid' | 'table'
type AdminPageSize = (typeof PAGE_SIZE_OPTIONS)[number]
type AdminStatusFilter =
  | 'all'
  | 'visible'
  | 'hidden'
  | 'zero-stock'
  | 'modified'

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

function readInitialViewMode(): AdminViewMode {
  try {
    const raw = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY)
    return raw === 'table' ? 'table' : 'grid'
  } catch {
    return 'grid'
  }
}

function readInitialPageSize(): AdminPageSize {
  try {
    const raw = Number(window.localStorage.getItem(PAGE_SIZE_STORAGE_KEY))
    if (PAGE_SIZE_OPTIONS.includes(raw as AdminPageSize)) {
      return raw as AdminPageSize
    }
  } catch {
    // Ignorar si localStorage no está disponible.
  }
  return 24
}

function handleImgError(event: SyntheticEvent<HTMLImageElement>): void {
  const img = event.currentTarget
  if (img.dataset.fallbackApplied === 'true') return
  img.dataset.fallbackApplied = 'true'
  img.src = FALLBACK_IMAGE
}

function getCompactBadge(visibility: ProductVisibilityReason): {
  label: string
  className: string
  title: string
} {
  switch (visibility) {
    case 'hidden-manual':
      return {
        label: 'Oculto',
        className: 'admin-badge--manual',
        title: 'Oculto manualmente en la tienda pública',
      }
    case 'hidden-zero-stock':
      return {
        label: 'Stock 0',
        className: 'admin-badge--auto',
        title: 'Oculto automáticamente por la regla de stock 0',
      }
    case 'hidden-zero-price':
      return {
        label: 'Precio 0',
        className: 'admin-badge--price',
        title: 'Oculto automáticamente por la regla de precio 0',
      }
    case 'visible':
    default:
      return {
        label: 'Visible',
        className: 'admin-badge--visible',
        title: 'Visible en la tienda pública',
      }
  }
}

function getPageNumbers(
  currentPage: number,
  totalPages: number,
): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages: Array<number | 'ellipsis'> = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  if (start > 2) pages.push('ellipsis')
  for (let page = start; page <= end; page += 1) {
    pages.push(page)
  }
  if (end < totalPages - 1) pages.push('ellipsis')
  pages.push(totalPages)

  return pages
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
  const [viewMode, setViewMode] = useState<AdminViewMode>(readInitialViewMode)
  const [pageSize, setPageSize] = useState<AdminPageSize>(readInitialPageSize)
  const [currentPage, setCurrentPage] = useState(1)

  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set())
  const [lastSelectedId, setLastSelectedId] = useState<string | null>(null)
  const [bulkCategory, setBulkCategory] = useState<UnifiedCategoryId>('medicamentos')
  const [confirmBulkReset, setConfirmBulkReset] = useState(false)
  const [bulkToast, setBulkToast] = useState<string | null>(null)

  const [drawerProductId, setDrawerProductId] = useState<string | null>(null)

  const shiftPressedRef = useRef(false)
  const selectPageCheckboxRef = useRef<HTMLInputElement | null>(null)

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

  const baseMaps = useMemo(() => {
    const categories = new Map<string, UnifiedCategoryId>()
    const featured = new Map<string, boolean>()
    const specialOffers = new Map<string, boolean>()

    for (const item of evaluatedItems) {
      categories.set(item.product.id, item.baseCategory)
      featured.set(item.product.id, item.product.featured)
      specialOffers.set(
        item.product.id,
        isProductBaseSpecialOffer(item.product),
      )
    }

    return { categories, featured, specialOffers }
  }, [evaluatedItems])

  const stats = useMemo(() => {
    let visible = 0
    let hidden = 0
    let hiddenManual = 0
    let hiddenAuto = 0
    let zeroStock = 0
    let modified = 0

    for (const item of evaluatedItems) {
      if (item.isVisible) {
        visible += 1
      } else {
        hidden += 1
        if (item.visibility === 'hidden-manual') {
          hiddenManual += 1
        } else {
          hiddenAuto += 1
        }
      }

      if (item.product.stock <= 0) {
        zeroStock += 1
      }

      if (
        Boolean(item.rule) ||
        pendingChanges.changedProductIds.has(item.product.id)
      ) {
        modified += 1
      }
    }

    return {
      total: evaluatedItems.length,
      visible,
      hidden,
      hiddenManual,
      hiddenAuto,
      zeroStock,
      modified,
    }
  }, [evaluatedItems, pendingChanges.changedProductIds])

  const filteredItems = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchQuery)

    return evaluatedItems.filter((item) => {
      if (categoryFilter !== 'all' && item.effectiveCategory !== categoryFilter) {
        return false
      }

      if (statusFilter === 'visible' && !item.isVisible) {
        return false
      }
      if (statusFilter === 'hidden' && item.isVisible) {
        return false
      }
      if (statusFilter === 'zero-stock' && item.product.stock > 0) {
        return false
      }
      if (
        statusFilter === 'modified' &&
        !item.rule &&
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

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize))
  const safePage = Math.min(currentPage, totalPages)
  const pageStartIndex = (safePage - 1) * pageSize
  const pageItems = filteredItems.slice(pageStartIndex, pageStartIndex + pageSize)
  const pageItemIds = pageItems.map((item) => item.product.id)

  const selectedOnPageCount = pageItemIds.reduce(
    (count, id) => (selectedIds.has(id) ? count + 1 : count),
    0,
  )
  const allPageSelected =
    pageItemIds.length > 0 && selectedOnPageCount === pageItemIds.length
  const somePageSelected =
    selectedOnPageCount > 0 && selectedOnPageCount < pageItemIds.length

  const allFilteredSelected =
    filteredItems.length > 0 &&
    filteredItems.every((item) => selectedIds.has(item.product.id))

  const drawerItem = useMemo(
    () =>
      drawerProductId
        ? (evaluatedItems.find((item) => item.product.id === drawerProductId) ??
          null)
        : null,
    [drawerProductId, evaluatedItems],
  )

  useEffect(() => {
    const checkbox = selectPageCheckboxRef.current
    if (!checkbox) return
    checkbox.indeterminate = somePageSelected
  }, [somePageSelected])

  useEffect(() => {
    if (!bulkToast) return
    const timer = window.setTimeout(() => {
      setBulkToast(null)
    }, 4500)
    return () => {
      window.clearTimeout(timer)
    }
  }, [bulkToast])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return

      if (drawerProductId !== null) {
        setDrawerProductId(null)
        return
      }

      if (confirmBulkReset) {
        setConfirmBulkReset(false)
        return
      }

      if (selectedIds.size > 0) {
        setSelectedIds(new Set())
        setLastSelectedId(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [drawerProductId, confirmBulkReset, selectedIds.size])

  function handleViewModeChange(nextMode: AdminViewMode) {
    setViewMode(nextMode)
    try {
      window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, nextMode)
    } catch {
      // Ignorar si localStorage no está disponible.
    }
  }

  function handlePageSizeChange(nextSize: AdminPageSize) {
    setPageSize(nextSize)
    setCurrentPage(1)
    try {
      window.localStorage.setItem(PAGE_SIZE_STORAGE_KEY, String(nextSize))
    } catch {
      // Ignorar si localStorage no está disponible.
    }
  }

  function clearSelection() {
    setSelectedIds(new Set())
    setLastSelectedId(null)
    setConfirmBulkReset(false)
  }

  function captureShiftKey(event: ReactMouseEvent<HTMLInputElement>) {
    shiftPressedRef.current = event.shiftKey
  }

  function handleToggleProductSelection(productId: string, checked: boolean) {
    const isShift = shiftPressedRef.current
    shiftPressedRef.current = false

    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (isShift && lastSelectedId) {
        const rangeIds = computeRangeSelection(
          pageItemIds,
          lastSelectedId,
          productId,
        )
        for (const id of rangeIds) {
          if (checked) {
            next.add(id)
          } else {
            next.delete(id)
          }
        }
      } else if (checked) {
        next.add(productId)
      } else {
        next.delete(productId)
      }

      if (next.size <= BULK_RESET_CONFIRM_THRESHOLD) {
        setConfirmBulkReset(false)
      }
      return next
    })
    setLastSelectedId(productId)
  }

  function handleToggleSelectPage(checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const id of pageItemIds) {
        if (checked) {
          next.add(id)
        } else {
          next.delete(id)
        }
      }
      if (next.size <= BULK_RESET_CONFIRM_THRESHOLD) {
        setConfirmBulkReset(false)
      }
      return next
    })
  }

  function handleSelectAllFiltered() {
    const next = new Set<string>()
    for (const item of filteredItems) {
      next.add(item.product.id)
    }
    setSelectedIds(next)
  }

  function showBulkFeedback(count: number, suffix?: string) {
    const noun = count === 1 ? 'producto actualizado' : 'productos actualizados'
    setBulkToast(
      `${count} ${noun}${suffix ? ` (${suffix})` : ''}. Recuerda presionar Guardar y publicar.`,
    )
  }

  function finishBulkAction(count: number, suffix?: string) {
    clearSelection()
    showBulkFeedback(count, suffix)
  }

  function handleBulkVisibility(hidden: boolean) {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    onDraftChange(bulkSetVisibility(draftControls, ids, hidden))
    finishBulkAction(ids.length, hidden ? 'ocultos' : 'visibles')
  }

  function handleBulkCategoryApply() {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    onDraftChange(
      bulkSetCategory(draftControls, ids, bulkCategory, baseMaps.categories),
    )
    const label =
      getUnifiedCategoryById(bulkCategory)?.shortName ?? bulkCategory
    finishBulkAction(ids.length, label)
  }

  function handleBulkFeatured(featured: boolean) {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    onDraftChange(
      bulkSetFeatured(draftControls, ids, featured, baseMaps.featured),
    )
    finishBulkAction(
      ids.length,
      featured ? 'destacados' : 'sin destacar',
    )
  }

  function handleBulkOffer(specialOffer: boolean) {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    onDraftChange(
      bulkSetSpecialOffer(
        draftControls,
        ids,
        specialOffer,
        baseMaps.specialOffers,
      ),
    )
    finishBulkAction(
      ids.length,
      specialOffer ? 'en oferta' : 'sin oferta',
    )
  }

  function executeBulkReset() {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    onDraftChange(bulkResetProductRules(draftControls, ids))
    finishBulkAction(ids.length, 'restablecidos a Control Facilito')
  }

  function handleBulkResetClick() {
    if (selectedIds.size > BULK_RESET_CONFIRM_THRESHOLD && !confirmBulkReset) {
      setConfirmBulkReset(true)
      return
    }
    executeBulkReset()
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

  function handleVisibilityToggle(productId: string, makeVisible: boolean) {
    onDraftChange(
      updateProductRuleInControls(draftControls, productId, {
        hidden: !makeVisible,
      }),
    )
  }

  function handleQuickFeaturedToggle(item: EvaluatedProductControl<Product>) {
    const nextValue = !item.effectiveFeatured
    const patchValue = nextValue === item.product.featured ? null : nextValue
    onDraftChange(
      updateProductRuleInControls(draftControls, item.product.id, {
        featured: patchValue,
      }),
    )
  }

  function handleQuickOfferToggle(item: EvaluatedProductControl<Product>) {
    const currentlyOffer = isEffectiveSpecialOffer(item)
    const nextValue = !currentlyOffer
    const baseOffer = isProductBaseSpecialOffer(item.product)
    const patchValue = nextValue === baseOffer ? null : nextValue
    onDraftChange(
      updateProductRuleInControls(draftControls, item.product.id, {
        specialOffer: patchValue,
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

  function handleRulePatch(
    productId: string,
    patch: Partial<ProductControlEntry>,
  ) {
    onDraftChange(updateProductRuleInControls(draftControls, productId, patch))
  }

  function handleResetProduct(productId: string) {
    onDraftChange(resetProductRuleInControls(draftControls, productId))
  }

  function handleResetFilters() {
    setSearchQuery('')
    setStatusFilter('all')
    setCategoryFilter('all')
    setCurrentPage(1)
  }

  const lastSavedText = savedControls.updatedAt
    ? `Guardado: ${new Date(savedControls.updatedAt).toLocaleString('es-BO', {
        dateStyle: 'short',
        timeStyle: 'short',
      })}`
    : 'Sin cambios publicados aún'

  const statChips: ReadonlyArray<{
    id: AdminStatusFilter
    label: string
    value: number
    tone: string
    title?: string
  }> = [
    {
      id: 'all',
      label: 'Todos',
      value: stats.total,
      tone: 'total',
      title: 'Mostrar todo el catálogo de Control Facilito',
    },
    {
      id: 'visible',
      label: 'Visibles',
      value: stats.visible,
      tone: 'visible',
      title: 'Filtrar productos visibles actualmente en la web',
    },
    {
      id: 'hidden',
      label: 'Ocultos',
      value: stats.hidden,
      tone: 'hidden',
      title: `${stats.hiddenManual} ocultos manualmente · ${stats.hiddenAuto} por reglas automáticas`,
    },
    {
      id: 'zero-stock',
      label: 'Stock 0',
      value: stats.zeroStock,
      tone: 'stock',
      title: 'Filtrar productos con stock 0 en Control Facilito',
    },
    {
      id: 'modified',
      label: 'Solo modificados',
      value: stats.modified,
      tone: 'modified',
      title: 'Productos con reglas guardadas o cambios sin publicar',
    },
  ]

  const rangeStart = filteredItems.length === 0 ? 0 : pageStartIndex + 1
  const rangeEnd = Math.min(pageStartIndex + pageItems.length, filteredItems.length)
  const pageNumbers = getPageNumbers(safePage, totalPages)

  return (
    <div className="admin-catalog">
      {saveStatus.kind === 'success' && (
        <div className="admin-alert admin-alert--success" role="status">
          <CheckCircle2 size={16} aria-hidden="true" />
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
          <AlertTriangle size={16} aria-hidden="true" />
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
              <RefreshCw size={13} aria-hidden="true" />
              Recargar desde GitHub
            </button>
          )}
        </div>
      )}

      {bulkToast && (
        <div className="admin-bulk-toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{bulkToast}</span>
          <button
            type="button"
            className="admin-bulk-toast__close"
            onClick={() => setBulkToast(null)}
            aria-label="Cerrar notificación"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      <section className="admin-stats-strip" aria-label="Resumen rápido y filtros de estado">
        <div className="admin-stats-chips" role="group" aria-label="Filtros rápidos">
          {statChips.map((chip) => {
            const isActive = statusFilter === chip.id
            return (
              <button
                key={chip.id}
                type="button"
                title={chip.title}
                aria-pressed={isActive}
                className={`admin-stat-chip admin-stat-chip--${chip.tone} ${
                  isActive ? 'admin-stat-chip--active' : ''
                }`}
                onClick={() => {
                  setStatusFilter(chip.id)
                  setCurrentPage(1)
                }}
              >
                <span className="admin-stat-chip__label">{chip.label}</span>
                <strong className="admin-stat-chip__value">{chip.value}</strong>
              </button>
            )
          })}
        </div>

        <div className="admin-stats-meta">
          <span className="admin-last-saved" title={savedControls.updatedBy ?? undefined}>
            {lastSavedText}
          </span>
          <button
            type="button"
            id="admin-refresh-data-btn"
            className="btn btn-secondary btn-sm admin-reload-btn"
            onClick={onReload}
            disabled={isLoading || isSaving}
          >
            <RefreshCw size={13} aria-hidden="true" />
            Recargar
          </button>
        </div>
      </section>

      <div className="admin-sticky-wrap">
        <section className="admin-toolbar" aria-label="Controles de catálogo">
          <div className="admin-toolbar__left">
            <label
              htmlFor="admin-select-page"
              className="admin-select-page"
              title="Seleccionar o desmarcar los productos visibles en esta página"
            >
              <input
                ref={selectPageCheckboxRef}
                id="admin-select-page"
                type="checkbox"
                className="admin-checkbox"
                checked={allPageSelected}
                disabled={pageItemIds.length === 0}
                onChange={(event) => handleToggleSelectPage(event.target.checked)}
              />
              <span>Seleccionar página</span>
            </label>

            <div className="admin-search">
              <Search size={15} className="admin-search__icon" aria-hidden="true" />
              <input
                id="admin-product-search"
                type="search"
                className="admin-search__input"
                placeholder="Buscar nombre, ID, SKU o marca..."
                aria-label="Buscar productos"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value)
                  setCurrentPage(1)
                }}
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  className="admin-search__clear"
                  aria-label="Limpiar búsqueda"
                  onClick={() => {
                    setSearchQuery('')
                    setCurrentPage(1)
                  }}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>

            <select
              id="admin-category-filter"
              className="admin-select admin-toolbar__cat-select"
              aria-label="Filtrar por categoría"
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value as UnifiedCategoryId | 'all')
                setCurrentPage(1)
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

          <div className="admin-toolbar__right">
            <div className="admin-toolbar__globals">
              <label
                htmlFor="admin-rule-hide-zero-stock"
                className="admin-mini-rule"
                title="Ocultar automáticamente en la web los productos con stock efectivo 0"
              >
                <input
                  id="admin-rule-hide-zero-stock"
                  type="checkbox"
                  className="admin-switch admin-switch--xs"
                  checked={draftControls.globalRules.hideZeroStock}
                  onChange={(event) =>
                    handleGlobalRuleToggle('hideZeroStock', event.target.checked)
                  }
                />
                <span>Ocultar stock 0</span>
              </label>

              <label
                htmlFor="admin-rule-hide-zero-price"
                className="admin-mini-rule"
                title="Ocultar automáticamente en la web los productos con precio 0"
              >
                <input
                  id="admin-rule-hide-zero-price"
                  type="checkbox"
                  className="admin-switch admin-switch--xs"
                  checked={draftControls.globalRules.hideZeroPrice}
                  onChange={(event) =>
                    handleGlobalRuleToggle('hideZeroPrice', event.target.checked)
                  }
                />
                <span>Ocultar precio 0</span>
              </label>
            </div>

            <div className="admin-toolbar__display">
              <div
                className="admin-view-toggle"
                role="group"
                aria-label="Modo de vista"
              >
                <button
                  type="button"
                  id="admin-view-grid-btn"
                  aria-pressed={viewMode === 'grid'}
                  className={`admin-view-toggle__btn ${
                    viewMode === 'grid' ? 'admin-view-toggle__btn--active' : ''
                  }`}
                  title="Vista en cuadrícula"
                  onClick={() => handleViewModeChange('grid')}
                >
                  <LayoutGrid size={14} aria-hidden="true" />
                  <span className="admin-view-toggle__label">Cuadrícula</span>
                </button>
                <button
                  type="button"
                  id="admin-view-table-btn"
                  aria-pressed={viewMode === 'table'}
                  className={`admin-view-toggle__btn ${
                    viewMode === 'table' ? 'admin-view-toggle__btn--active' : ''
                  }`}
                  title="Vista en tabla compacta"
                  onClick={() => handleViewModeChange('table')}
                >
                  <List size={14} aria-hidden="true" />
                  <span className="admin-view-toggle__label">Tabla</span>
                </button>
              </div>

              <select
                id="admin-page-size"
                className="admin-select admin-select--pagesize"
                aria-label="Productos por página"
                value={pageSize}
                onChange={(event) =>
                  handlePageSizeChange(Number(event.target.value) as AdminPageSize)
                }
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size} / pág
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {allPageSelected && filteredItems.length > pageItems.length && (
          <div className="admin-select-all-banner" role="status">
            {!allFilteredSelected ? (
              <>
                <span>
                  Seleccionaste los <strong>{pageItems.length}</strong> productos
                  de esta página.
                </span>
                <button
                  type="button"
                  className="admin-link-btn"
                  onClick={handleSelectAllFiltered}
                >
                  Seleccionar los {filteredItems.length} productos de este filtro
                </button>
              </>
            ) : (
              <span>
                Todos los <strong>{filteredItems.length}</strong> productos de
                este filtro están seleccionados.
              </span>
            )}
            <button
              type="button"
              className="admin-link-btn admin-link-btn--muted"
              onClick={clearSelection}
            >
              Limpiar selección
            </button>
          </div>
        )}

        {selectedIds.size > 0 && (
          <section
            className="admin-bulk-bar"
            role="region"
            aria-label="Acciones en bloque"
          >
            <div className="admin-bulk-bar__info">
              <Check size={14} aria-hidden="true" />
              <strong>
                {selectedIds.size}{' '}
                {selectedIds.size === 1 ? 'seleccionado' : 'seleccionados'}
              </strong>
            </div>

            {confirmBulkReset ? (
              <div className="admin-bulk-confirm">
                <span>
                  ¿Restablecer <strong>{selectedIds.size}</strong> productos a
                  Control Facilito?
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm admin-bulk-btn"
                  onClick={executeBulkReset}
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm admin-bulk-btn"
                  onClick={() => setConfirmBulkReset(false)}
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <div className="admin-bulk-bar__controls">
                <div className="admin-bulk-group">
                  <button
                    type="button"
                    className="admin-bulk-action"
                    onClick={() => handleBulkVisibility(true)}
                  >
                    <EyeOff size={13} aria-hidden="true" />
                    Ocultar
                  </button>
                  <button
                    type="button"
                    className="admin-bulk-action"
                    onClick={() => handleBulkVisibility(false)}
                  >
                    <Eye size={13} aria-hidden="true" />
                    Mostrar
                  </button>
                </div>

                <div className="admin-bulk-group admin-bulk-group--cat">
                  <select
                    aria-label="Categoría para aplicar en bloque"
                    className="admin-select admin-select--bulk"
                    value={bulkCategory}
                    onChange={(event) =>
                      setBulkCategory(event.target.value as UnifiedCategoryId)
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
                    className="admin-bulk-action admin-bulk-action--apply"
                    onClick={handleBulkCategoryApply}
                  >
                    Aplicar
                  </button>
                </div>

                <div className="admin-bulk-group">
                  <button
                    type="button"
                    className="admin-bulk-action"
                    title="Marcar seleccionados como destacados"
                    onClick={() => handleBulkFeatured(true)}
                  >
                    <Star size={13} aria-hidden="true" />
                    Destacar
                  </button>
                  <button
                    type="button"
                    className="admin-bulk-action"
                    title="Quitar destacado de seleccionados"
                    onClick={() => handleBulkFeatured(false)}
                  >
                    Quitar
                  </button>
                </div>

                <div className="admin-bulk-group">
                  <button
                    type="button"
                    className="admin-bulk-action"
                    title="Marcar seleccionados en oferta especial"
                    onClick={() => handleBulkOffer(true)}
                  >
                    <Tag size={13} aria-hidden="true" />
                    Oferta
                  </button>
                  <button
                    type="button"
                    className="admin-bulk-action"
                    title="Quitar oferta especial de seleccionados"
                    onClick={() => handleBulkOffer(false)}
                  >
                    Quitar
                  </button>
                </div>

                <button
                  type="button"
                  className="admin-bulk-action admin-bulk-action--reset"
                  onClick={handleBulkResetClick}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  Restablecer
                </button>
              </div>
            )}

            <button
              type="button"
              className="admin-bulk-clear"
              onClick={clearSelection}
              title="Limpiar selección (Esc)"
              aria-label="Limpiar selección"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </section>
        )}
      </div>

      <div className="admin-results-row" aria-live="polite">
        <span>
          Mostrando <strong>{rangeStart}</strong>–<strong>{rangeEnd}</strong> de{' '}
          <strong>{filteredItems.length}</strong> productos
        </span>
        {selectedIds.size > 0 && (
          <span className="admin-results-hint">
            Tip: usa <kbd>Shift</kbd> + clic para rangos y <kbd>Esc</kbd> para
            limpiar
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="admin-empty" role="status">
          <p className="admin-empty__title">Cargando catálogo completo…</p>
          <p className="admin-empty__text">
            Consultando productos de Control Facilito y controles vigentes en
            GitHub.
          </p>
        </div>
      ) : pageItems.length === 0 ? (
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
            onClick={handleResetFilters}
          >
            Mostrar todos
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="admin-product-grid">
          {pageItems.map((item) => {
            const { product, rule } = item
            const badge = getCompactBadge(item.visibility)
            const isSelected = selectedIds.has(product.id)
            const isUnsaved = pendingChanges.changedProductIds.has(product.id)
            const isManuallyHidden = rule?.hidden === true
            const isOffer = isEffectiveSpecialOffer(item)
            const hasExtraSettings =
              item.stockOverride !== null || Boolean(rule?.note)
            const skuLabel = product.code || product.barcode || ''

            return (
              <article
                key={product.id}
                className={`admin-grid-card ${
                  !item.isVisible ? 'admin-grid-card--hidden' : ''
                } ${isUnsaved ? 'admin-grid-card--unsaved' : ''} ${
                  isSelected ? 'admin-grid-card--selected' : ''
                }`}
              >
                <div className="admin-grid-card__top">
                  <div className="admin-grid-card__top-left">
                    <label className="admin-check-touch" aria-label={`Seleccionar ${product.name}`}>
                      <input
                        type="checkbox"
                        className="admin-checkbox"
                        checked={isSelected}
                        onClick={captureShiftKey}
                        onChange={(event) =>
                          handleToggleProductSelection(
                            product.id,
                            event.target.checked,
                          )
                        }
                      />
                    </label>
                    <span
                      className={`admin-badge ${badge.className}`}
                      title={badge.title}
                    >
                      {badge.label}
                    </span>
                    {isUnsaved && (
                      <span className="admin-badge admin-badge--unsaved">
                        Pendiente
                      </span>
                    )}
                  </div>

                  <label
                    htmlFor={`admin-vis-grid-${product.id}`}
                    className="admin-vis-inline"
                    title={
                      isManuallyHidden
                        ? 'Oculto manualmente — clic para mostrar'
                        : 'Visible — clic para ocultar'
                    }
                  >
                    <input
                      id={`admin-vis-grid-${product.id}`}
                      type="checkbox"
                      className="admin-switch admin-switch--xs"
                      checked={!isManuallyHidden}
                      aria-label={
                        isManuallyHidden
                          ? `Mostrar ${product.name}`
                          : `Ocultar ${product.name}`
                      }
                      onChange={(event) =>
                        handleVisibilityToggle(product.id, event.target.checked)
                      }
                    />
                  </label>
                </div>

                <div className="admin-grid-card__body">
                  <img
                    src={product.image || FALLBACK_IMAGE}
                    alt={product.name}
                    width={44}
                    height={44}
                    loading="lazy"
                    className="admin-grid-card__thumb"
                    onError={handleImgError}
                  />
                  <div className="admin-grid-card__copy">
                    <h3
                      className="admin-grid-card__name"
                      title={product.name}
                    >
                      {product.name}
                    </h3>
                    <div className="admin-grid-card__price-row">
                      <strong className="admin-grid-card__price">
                        {formatCurrency(product.price)}
                      </strong>
                      <span
                        className={`admin-stock-pill ${
                          item.stockOverride !== null
                            ? 'admin-stock-pill--manual'
                            : item.effectiveStock <= 0
                              ? 'admin-stock-pill--zero'
                              : ''
                        }`}
                        title={
                          item.stockOverride !== null
                            ? `Stock manual en web (Control Facilito: ${product.stock})`
                            : `Stock real de Control Facilito: ${product.stock}`
                        }
                      >
                        {item.stockOverride !== null
                          ? `Manual: ${item.stockOverride}`
                          : `Stock: ${product.stock}`}
                      </span>
                    </div>
                    <p
                      className="admin-grid-card__meta"
                      title={`ID: ${product.id}${skuLabel ? ` · SKU: ${skuLabel}` : ''}${product.brand ? ` · ${product.brand}` : ''}`}
                    >
                      #{product.id}
                      {skuLabel ? ` · ${skuLabel}` : ''}
                    </p>
                  </div>
                </div>

                <select
                  aria-label={`Categoría de ${product.name}`}
                  className={`admin-select admin-select--card ${
                    item.categoryModified ? 'admin-select--edited' : ''
                  }`}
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

                <div className="admin-grid-card__footer">
                  <div className="admin-quick-chips">
                    <button
                      type="button"
                      aria-pressed={item.effectiveFeatured}
                      className={`admin-quick-chip ${
                        item.effectiveFeatured
                          ? 'admin-quick-chip--featured'
                          : ''
                      }`}
                      title={
                        item.effectiveFeatured
                          ? 'Quitar de destacados'
                          : 'Marcar como destacado'
                      }
                      onClick={() => handleQuickFeaturedToggle(item)}
                    >
                      <Star
                        size={12}
                        fill={item.effectiveFeatured ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                      <span>Destacado</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={isOffer}
                      className={`admin-quick-chip ${
                        isOffer ? 'admin-quick-chip--offer' : ''
                      }`}
                      title={
                        isOffer
                          ? 'Quitar de ofertas especiales'
                          : 'Marcar como oferta especial'
                      }
                      onClick={() => handleQuickOfferToggle(item)}
                    >
                      <Tag size={12} aria-hidden="true" />
                      <span>Oferta</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    className="admin-settings-btn"
                    onClick={() => setDrawerProductId(product.id)}
                    title={
                      hasExtraSettings
                        ? 'Abrir ajustes (tiene stock manual o nota interna)'
                        : 'Abrir ajustes avanzados'
                    }
                  >
                    <SlidersHorizontal size={13} aria-hidden="true" />
                    <span>Ajustes</span>
                    {hasExtraSettings && (
                      <span
                        className="admin-settings-dot"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th className="admin-table__col-check">
                  <span className="sr-only">Seleccionar</span>
                </th>
                <th>Producto</th>
                <th className="admin-table__col-num">Precio</th>
                <th className="admin-table__col-num">Stock</th>
                <th>Visibilidad</th>
                <th>Categoría</th>
                <th className="admin-table__col-quick">Rápidos</th>
                <th className="admin-table__col-actions">
                  <span className="sr-only">Ajustes</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((item) => {
                const { product, rule } = item
                const badge = getCompactBadge(item.visibility)
                const isSelected = selectedIds.has(product.id)
                const isUnsaved = pendingChanges.changedProductIds.has(
                  product.id,
                )
                const isManuallyHidden = rule?.hidden === true
                const isOffer = isEffectiveSpecialOffer(item)
                const hasExtraSettings =
                  item.stockOverride !== null || Boolean(rule?.note)
                const skuLabel = product.code || product.barcode || ''

                return (
                  <tr
                    key={product.id}
                    className={`admin-table__row ${
                      !item.isVisible ? 'admin-table__row--hidden' : ''
                    } ${isUnsaved ? 'admin-table__row--unsaved' : ''} ${
                      isSelected ? 'admin-table__row--selected' : ''
                    }`}
                  >
                    <td className="admin-table__col-check">
                      <label
                        className="admin-check-touch"
                        aria-label={`Seleccionar ${product.name}`}
                      >
                        <input
                          type="checkbox"
                          className="admin-checkbox"
                          checked={isSelected}
                          onClick={captureShiftKey}
                          onChange={(event) =>
                            handleToggleProductSelection(
                              product.id,
                              event.target.checked,
                            )
                          }
                        />
                      </label>
                    </td>
                    <td>
                      <div className="admin-table__product">
                        <img
                          src={product.image || FALLBACK_IMAGE}
                          alt=""
                          width={32}
                          height={32}
                          loading="lazy"
                          className="admin-table__thumb"
                          onError={handleImgError}
                        />
                        <div className="admin-table__product-copy">
                          <span
                            className="admin-table__name"
                            title={product.name}
                          >
                            {product.name}
                          </span>
                          <span className="admin-table__meta">
                            #{product.id}
                            {skuLabel ? ` · ${skuLabel}` : ''}
                            {product.brand ? ` · ${product.brand}` : ''}
                            {isUnsaved && (
                              <span className="admin-table__unsaved-tag">
                                Pendiente
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="admin-table__col-num">
                      <strong className="admin-table__price">
                        {formatCurrency(product.price)}
                      </strong>
                    </td>
                    <td className="admin-table__col-num">
                      <span
                        className={`admin-stock-pill ${
                          item.stockOverride !== null
                            ? 'admin-stock-pill--manual'
                            : item.effectiveStock <= 0
                              ? 'admin-stock-pill--zero'
                              : ''
                        }`}
                        title={
                          item.stockOverride !== null
                            ? `Stock manual (Control Facilito: ${product.stock})`
                            : `Stock Control Facilito: ${product.stock}`
                        }
                      >
                        {item.stockOverride !== null
                          ? `M: ${item.stockOverride}`
                          : product.stock}
                      </span>
                    </td>
                    <td>
                      <div className="admin-table__vis">
                        <input
                          id={`admin-vis-tbl-${product.id}`}
                          type="checkbox"
                          className="admin-switch admin-switch--xs"
                          checked={!isManuallyHidden}
                          aria-label={
                            isManuallyHidden
                              ? `Mostrar ${product.name}`
                              : `Ocultar ${product.name}`
                          }
                          onChange={(event) =>
                            handleVisibilityToggle(
                              product.id,
                              event.target.checked,
                            )
                          }
                        />
                        <span
                          className={`admin-badge ${badge.className}`}
                          title={badge.title}
                        >
                          {badge.label}
                        </span>
                      </div>
                    </td>
                    <td>
                      <select
                        aria-label={`Categoría de ${product.name}`}
                        className={`admin-select admin-select--table ${
                          item.categoryModified ? 'admin-select--edited' : ''
                        }`}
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
                    </td>
                    <td className="admin-table__col-quick">
                      <div className="admin-table__quick-btns">
                        <button
                          type="button"
                          aria-pressed={item.effectiveFeatured}
                          className={`admin-icon-chip ${
                            item.effectiveFeatured
                              ? 'admin-icon-chip--featured'
                              : ''
                          }`}
                          title={
                            item.effectiveFeatured
                              ? 'Quitar destacado'
                              : 'Marcar destacado'
                          }
                          aria-label={`Destacado: ${product.name}`}
                          onClick={() => handleQuickFeaturedToggle(item)}
                        >
                          <Star
                            size={13}
                            fill={
                              item.effectiveFeatured ? 'currentColor' : 'none'
                            }
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          aria-pressed={isOffer}
                          className={`admin-icon-chip ${
                            isOffer ? 'admin-icon-chip--offer' : ''
                          }`}
                          title={
                            isOffer ? 'Quitar oferta' : 'Marcar oferta especial'
                          }
                          aria-label={`Oferta: ${product.name}`}
                          onClick={() => handleQuickOfferToggle(item)}
                        >
                          <Tag size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                    <td className="admin-table__col-actions">
                      <button
                        type="button"
                        className="admin-settings-btn admin-settings-btn--compact"
                        onClick={() => setDrawerProductId(product.id)}
                        title="Abrir ajustes avanzados"
                        aria-label={`Ajustes de ${product.name}`}
                      >
                        <SlidersHorizontal size={13} aria-hidden="true" />
                        {hasExtraSettings && (
                          <span
                            className="admin-settings-dot"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {!isLoading && filteredItems.length > 0 && totalPages > 1 && (
        <nav className="admin-pagination" aria-label="Paginación de productos">
          <button
            type="button"
            className="admin-page-btn"
            disabled={safePage <= 1}
            onClick={() => {
              setCurrentPage((prev) => Math.max(1, prev - 1))
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            <ChevronLeft size={14} aria-hidden="true" />
            Anterior
          </button>

          <div className="admin-page-numbers">
            {pageNumbers.map((entry, index) =>
              entry === 'ellipsis' ? (
                <span key={`ellipsis-${index}`} className="admin-page-ellipsis">
                  …
                </span>
              ) : (
                <button
                  key={entry}
                  type="button"
                  aria-current={entry === safePage ? 'page' : undefined}
                  className={`admin-page-btn admin-page-btn--num ${
                    entry === safePage ? 'admin-page-btn--active' : ''
                  }`}
                  onClick={() => {
                    setCurrentPage(entry)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                >
                  {entry}
                </button>
              ),
            )}
          </div>

          <button
            type="button"
            className="admin-page-btn"
            disabled={safePage >= totalPages}
            onClick={() => {
              setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            Siguiente
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </nav>
      )}

      <AdminProductDrawer
        item={drawerItem}
        isUnsaved={
          drawerItem
            ? pendingChanges.changedProductIds.has(drawerItem.product.id)
            : false
        }
        onClose={() => setDrawerProductId(null)}
        onVisibilityChange={handleVisibilityToggle}
        onCategoryChange={handleCategoryChange}
        onStockOverrideChange={handleStockOverrideChange}
        onRulePatch={handleRulePatch}
        onReset={handleResetProduct}
      />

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
