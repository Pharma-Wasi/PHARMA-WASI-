import type { SyntheticEvent } from 'react'
import { RotateCcw, Star, Tag, X } from 'lucide-react'
import {
  UNIFIED_CATEGORIES,
  getUnifiedCategoryById,
} from '@/config/categories'
import type { UnifiedCategoryId } from '@/config/categories'
import type {
  EvaluatedProductControl,
  ProductControlEntry,
  ProductVisibilityReason,
} from '@/config/catalogControls'
import type { Product } from '@/types'
import { formatCurrency } from '@/utils/format'

const FALLBACK_IMAGE = '/images/cat-medicamentos.jpg'

interface AdminProductDrawerProps {
  item: EvaluatedProductControl<Product> | null
  isUnsaved: boolean
  onClose: () => void
  onVisibilityChange: (productId: string, makeVisible: boolean) => void
  onCategoryChange: (
    item: EvaluatedProductControl<Product>,
    nextCategory: UnifiedCategoryId,
  ) => void
  onStockOverrideChange: (productId: string, rawValue: string) => void
  onRulePatch: (productId: string, patch: Partial<ProductControlEntry>) => void
  onReset: (productId: string) => void
}

function handleImgError(event: SyntheticEvent<HTMLImageElement>): void {
  const img = event.currentTarget
  if (img.dataset.fallbackApplied === 'true') return
  img.dataset.fallbackApplied = 'true'
  img.src = FALLBACK_IMAGE
}

function getDrawerVisibilityBadge(visibility: ProductVisibilityReason): {
  label: string
  className: string
} {
  switch (visibility) {
    case 'hidden-manual':
      return { label: 'Oculto manualmente', className: 'admin-badge--manual' }
    case 'hidden-zero-stock':
      return { label: 'Oculto por stock 0', className: 'admin-badge--auto' }
    case 'hidden-zero-price':
      return { label: 'Oculto por precio 0', className: 'admin-badge--price' }
    case 'visible':
    default:
      return { label: 'Visible en web', className: 'admin-badge--visible' }
  }
}

const TRI_STATE_OPTIONS: ReadonlyArray<{
  value: boolean | null
  label: string
}> = [
  { value: null, label: 'Automático' },
  { value: true, label: 'Sí' },
  { value: false, label: 'No' },
]

export function AdminProductDrawer({
  item,
  isUnsaved,
  onClose,
  onVisibilityChange,
  onCategoryChange,
  onStockOverrideChange,
  onRulePatch,
  onReset,
}: AdminProductDrawerProps) {
  if (!item) return null

  const { product, rule } = item
  const badge = getDrawerVisibilityBadge(item.visibility)
  const isManuallyHidden = rule?.hidden === true
  const skuLabel = product.code || product.barcode || ''
  const baseCatName =
    getUnifiedCategoryById(item.baseCategory)?.name ?? item.baseCategory
  const noteValue = rule?.note ?? ''
  const featuredValue: boolean | null =
    typeof rule?.featured === 'boolean' ? rule.featured : null
  const offerValue: boolean | null =
    typeof rule?.specialOffer === 'boolean' ? rule.specialOffer : null

  return (
    <div className="admin-drawer-root" role="presentation">
      <div
        className="admin-drawer-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="admin-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-drawer-title"
      >
        <div className="admin-drawer__header">
          <div className="admin-drawer__product">
            <img
              src={product.image || FALLBACK_IMAGE}
              alt={product.name}
              width={52}
              height={52}
              className="admin-drawer__thumb"
              onError={handleImgError}
            />
            <div className="admin-drawer__product-copy">
              <div className="admin-drawer__badges">
                <span className={`admin-badge ${badge.className}`}>
                  {badge.label}
                </span>
                {isUnsaved && (
                  <span className="admin-badge admin-badge--unsaved">
                    Pendiente
                  </span>
                )}
              </div>
              <h2 id="admin-drawer-title" className="admin-drawer__title">
                {product.name}
              </h2>
              <div className="admin-drawer__meta">
                <span>ID: {product.id}</span>
                {skuLabel && <span>SKU: {skuLabel}</span>}
                {product.brand && <span>{product.brand}</span>}
                <strong>{formatCurrency(product.price)}</strong>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="admin-drawer__close"
            onClick={onClose}
            aria-label="Cerrar panel de ajustes"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="admin-drawer__body">
          <div className="admin-drawer-field">
            <label
              htmlFor={`drawer-vis-${product.id}`}
              className="admin-drawer-switch-row"
            >
              <span className="admin-drawer-switch-row__copy">
                <span className="admin-drawer-field__label">
                  Visibilidad en web
                </span>
                <span className="admin-drawer-field__hint">
                  {isManuallyHidden
                    ? 'Oculto manualmente para los clientes.'
                    : 'Permitido en la tienda pública.'}
                </span>
              </span>
              <input
                id={`drawer-vis-${product.id}`}
                type="checkbox"
                className="admin-switch"
                checked={!isManuallyHidden}
                onChange={(event) =>
                  onVisibilityChange(product.id, event.target.checked)
                }
              />
            </label>
            {item.visibility === 'hidden-zero-stock' && (
              <p className="admin-drawer-note admin-drawer-note--warning">
                Actualmente oculto por la regla global de stock 0. Asigna un
                stock manual mayor a 0 o desactiva la regla global para
                mostrarlo.
              </p>
            )}
            {item.visibility === 'hidden-zero-price' && (
              <p className="admin-drawer-note admin-drawer-note--warning">
                Actualmente oculto por la regla global de precio 0. Actualiza el
                precio en Control Facilito o desactiva la regla global.
              </p>
            )}
          </div>

          <div className="admin-drawer-field">
            <label
              htmlFor={`drawer-cat-${product.id}`}
              className="admin-drawer-field__label"
            >
              Categoría en la web
            </label>
            <select
              id={`drawer-cat-${product.id}`}
              className="admin-drawer-input"
              value={item.effectiveCategory}
              onChange={(event) =>
                onCategoryChange(item, event.target.value as UnifiedCategoryId)
              }
            >
              {UNIFIED_CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <span className="admin-drawer-field__hint">
              Categoría base (mapa/API): <strong>{baseCatName}</strong>
            </span>
          </div>

          <div className="admin-drawer-field">
            <label
              htmlFor={`drawer-stock-${product.id}`}
              className="admin-drawer-field__label"
            >
              Stock manual en web
            </label>
            <div className="admin-drawer-stock-row">
              <input
                id={`drawer-stock-${product.id}`}
                type="number"
                min={0}
                step={1}
                className="admin-drawer-input"
                placeholder={`Usar Control Facilito (${product.stock})`}
                value={
                  item.stockOverride !== null ? String(item.stockOverride) : ''
                }
                onChange={(event) =>
                  onStockOverrideChange(product.id, event.target.value)
                }
              />
              {item.stockOverride !== null && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onStockOverrideChange(product.id, '')}
                >
                  Usar CF
                </button>
              )}
            </div>
            <span className="admin-drawer-field__hint">
              Stock efectivo en web: <strong>{item.effectiveStock}</strong>{' '}
              (Control Facilito: {product.stock})
            </span>
          </div>

          <div className="admin-drawer-field">
            <span className="admin-drawer-field__label admin-drawer-field__label--icon">
              <Star size={14} aria-hidden="true" />
              Destacado en portada
            </span>
            <div
              className="admin-segmented"
              role="group"
              aria-label="Destacado en portada"
            >
              {TRI_STATE_OPTIONS.map((option) => {
                const active = featuredValue === option.value
                return (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={active}
                    className={`admin-segmented__btn ${
                      active ? 'admin-segmented__btn--active' : ''
                    }`}
                    onClick={() =>
                      onRulePatch(product.id, { featured: option.value })
                    }
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
            <span className="admin-drawer-field__hint">
              Estado base: {product.featured ? 'Destacado' : 'Normal'}.
            </span>
          </div>

          <div className="admin-drawer-field">
            <span className="admin-drawer-field__label admin-drawer-field__label--icon">
              <Tag size={14} aria-hidden="true" />
              Oferta especial
            </span>
            <div
              className="admin-segmented"
              role="group"
              aria-label="Oferta especial"
            >
              {TRI_STATE_OPTIONS.map((option) => {
                const active = offerValue === option.value
                return (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={active}
                    className={`admin-segmented__btn ${
                      active ? 'admin-segmented__btn--active-offer' : ''
                    }`}
                    onClick={() =>
                      onRulePatch(product.id, { specialOffer: option.value })
                    }
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
            <span className="admin-drawer-field__hint">
              Estado efectivo:{' '}
              {item.effectiveSpecialOffer ? 'En oferta' : 'Sin oferta manual'}.
            </span>
          </div>

          <div className="admin-drawer-field">
            <div className="admin-drawer-label-row">
              <label
                htmlFor={`drawer-note-${product.id}`}
                className="admin-drawer-field__label"
              >
                Nota interna (no visible para clientes)
              </label>
              <span className="admin-drawer-char-count">
                {noteValue.length}/400
              </span>
            </div>
            <textarea
              id={`drawer-note-${product.id}`}
              rows={3}
              maxLength={400}
              className="admin-drawer-textarea"
              placeholder="Ej. Sin stock físico hasta el lunes, revisar categoría..."
              value={noteValue}
              onChange={(event) =>
                onRulePatch(product.id, { note: event.target.value })
              }
            />
          </div>
        </div>

        <div className="admin-drawer__footer">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={!rule}
            onClick={() => onReset(product.id)}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Restablecer a Control Facilito
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onClose}
          >
            Listo
          </button>
        </div>
      </aside>
    </div>
  )
}
