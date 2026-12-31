import { useState } from 'react'
import type { SyntheticEvent } from 'react'
import { Check, Minus, Plus, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { WhatsAppIcon3D } from '@/components/common/WhatsAppIcon3D'
import { useCart } from '@/hooks/useCart'
import type { Product } from '@/types'
import { formatCurrency, getDiscountPercentage } from '@/utils/format'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './ProductCard.css'

const FALLBACK_IMAGE = '/images/cat-medicamentos.jpg'

interface ProductCardProps {
  product: Product
  variant?: 'compact' | 'catalog'
  viewMode?: 'grid' | 'list'
}

function handleImageError(event: SyntheticEvent<HTMLImageElement>): void {
  const img = event.currentTarget
  if (img.dataset.fallbackApplied === 'true') return
  img.dataset.fallbackApplied = 'true'
  img.src = FALLBACK_IMAGE
}

export function ProductCard({
  product,
  variant = 'catalog',
  viewMode = 'grid',
}: ProductCardProps) {
  const { addItem, updateQuantity, getItemQuantity } = useCart()
  const quantityInCart = getItemQuantity(product.id)
  const [pendingQty, setPendingQty] = useState(1)
  const [justAdded, setJustAdded] = useState(false)

  const discountPercent = getDiscountPercentage(
    product.price,
    product.originalPrice,
  )
  const hasPrice = Number.isFinite(product.price) && product.price > 0
  const isOutOfStock = product.trackInventory !== false && product.stock <= 0
  const maxSelectable =
    product.trackInventory === false ? 99 : Math.max(1, product.stock)
  const brandLabel =
    product.brand?.trim() ||
    (product.laboratory && product.laboratory !== 'Pharma-Wasi'
      ? product.laboratory
      : '')
  const descriptionExcerpt =
    product.shortDescription.trim() || product.description.trim()
  const inquiryLabel = product.code
    ? `${product.name} (Código: ${product.code})`
    : product.name
  const whatsappUrl = buildGeneralInquiryUrl(
    `precio y disponibilidad de ${inquiryLabel}`,
  )

  function handleCatalogAdd() {
    if (isOutOfStock || !hasPrice) return
    addItem(product, pendingQty)
    setJustAdded(true)
    setPendingQty(1)
    window.setTimeout(() => setJustAdded(false), 1200)
  }

  if (variant === 'compact') {
    return (
      <article className="product-card product-card--compact">
        <Link
          to={`/producto/${product.slug}`}
          className="product-card__media"
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            src={product.image}
            alt={product.name}
            className="product-card__image"
            width={136}
            height={136}
            loading="lazy"
            onError={handleImageError}
          />
        </Link>

        <div className="product-card__body">
          <h3 className="product-card__title">
            <Link
              to={`/producto/${product.slug}`}
              className="product-card__title-link"
            >
              {product.name}
            </Link>
          </h3>

          <div className="product-card__bottom">
            <div className="product-card__pricing">
              {hasPrice ? (
                <span className="product-card__price">
                  {formatCurrency(product.price)}
                </span>
              ) : (
                <span className="product-card__price product-card__price--consult">
                  Consultar precio
                </span>
              )}
            </div>

            <div className="product-card__action">
              {!hasPrice ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  id={`product-consult-${product.id}`}
                  className="product-card__consult-btn"
                  aria-label={`Consultar precio de ${product.name} por WhatsApp`}
                >
                  <WhatsAppIcon3D size={18} />
                  Consultar
                </a>
              ) : quantityInCart > 0 ? (
                <div
                  className="qty-stepper"
                  aria-label={`Cantidad de ${product.name} en el carrito`}
                >
                  <button
                    type="button"
                    id={`product-dec-${product.id}`}
                    className="qty-stepper__btn"
                    onClick={() => updateQuantity(product.id, quantityInCart - 1)}
                    aria-label={`Quitar una unidad de ${product.name}`}
                  >
                    <Minus size={12} aria-hidden="true" />
                  </button>
                  <span className="qty-stepper__value" aria-live="polite">
                    {quantityInCart}
                  </span>
                  <button
                    type="button"
                    id={`product-inc-${product.id}`}
                    className="qty-stepper__btn"
                    disabled={
                      product.trackInventory !== false &&
                      quantityInCart >= product.stock
                    }
                    onClick={() => updateQuantity(product.id, quantityInCart + 1)}
                    aria-label={`Agregar otra unidad de ${product.name}`}
                  >
                    <Plus size={12} aria-hidden="true" />
                  </button>
                </div>
              ) : isOutOfStock ? (
                <button
                  type="button"
                  id={`product-add-${product.id}`}
                  className="product-card__out-btn"
                  disabled
                >
                  Agotado
                </button>
              ) : (
                <button
                  type="button"
                  id={`product-add-${product.id}`}
                  className="product-card__plus-btn"
                  onClick={() => addItem(product, 1)}
                  aria-label={`Agregar ${product.name} al carrito`}
                >
                  <Plus size={18} strokeWidth={2.6} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article
      className={`product-card product-card--catalog ${
        viewMode === 'list' ? 'product-card--list' : ''
      }`}
    >
      <div className="product-card__content-row">
        <Link
          to={`/producto/${product.slug}`}
          className="product-card__media"
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            src={product.image}
            alt={product.name}
            className="product-card__image"
            width={152}
            height={152}
            loading="lazy"
            onError={handleImageError}
          />
        </Link>

        <div className="product-card__info">
          <div className="product-card__meta">
            {brandLabel && (
              <span className="product-card__brand">{brandLabel}</span>
            )}
            {product.requiresPrescription && (
              <span className="product-card__rx-tag">Con receta</span>
            )}
          </div>

          <h3 className="product-card__title">
            <Link
              to={`/producto/${product.slug}`}
              className="product-card__title-link"
            >
              {product.name}
            </Link>
          </h3>

          {descriptionExcerpt && (
            <p className="product-card__description">{descriptionExcerpt}</p>
          )}
        </div>
      </div>

      <div className="product-card__footer">
        <div className="product-card__pricing">
          {hasPrice ? (
            <>
              <span className="product-card__price">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && discountPercent !== null && (
                <span className="product-card__discount-row">
                  <span className="product-card__original-price">
                    {formatCurrency(product.originalPrice)}
                  </span>
                  <span className="product-card__discount-pct">
                    -{discountPercent}%
                  </span>
                </span>
              )}
            </>
          ) : (
            <span className="product-card__price product-card__price--consult">
              Consultar precio
            </span>
          )}
        </div>

        <div className="product-card__action-group">
          {!hasPrice ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              id={`product-consult-${product.id}`}
              className="product-card__consult-btn"
              aria-label={`Consultar precio de ${product.name} por WhatsApp`}
            >
              <WhatsAppIcon3D size={18} />
              Consultar
            </a>
          ) : isOutOfStock ? (
            <button
              type="button"
              id={`product-add-${product.id}`}
              className="product-card__out-btn"
              disabled
            >
              Agotado
            </button>
          ) : (
            <>
              <div
                className="qty-picker"
                aria-label={`Seleccionar cantidad de ${product.name}`}
              >
                <button
                  type="button"
                  className="qty-picker__btn"
                  disabled={pendingQty <= 1}
                  onClick={() => setPendingQty((q) => Math.max(1, q - 1))}
                  aria-label="Restar uno"
                >
                  <Minus size={12} aria-hidden="true" />
                </button>
                <span className="qty-picker__value" aria-live="polite">
                  {pendingQty}
                </span>
                <button
                  type="button"
                  className="qty-picker__btn"
                  disabled={pendingQty >= maxSelectable}
                  onClick={() =>
                    setPendingQty((q) => Math.min(maxSelectable, q + 1))
                  }
                  aria-label="Sumar uno"
                >
                  <Plus size={12} aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                id={`product-add-${product.id}`}
                className={`product-card__add-btn ${
                  justAdded ? 'product-card__add-btn--added' : ''
                }`}
                onClick={handleCatalogAdd}
                aria-label={`Agregar ${pendingQty} de ${product.name} al carrito`}
              >
                {justAdded ? (
                  <>
                    <Check size={14} aria-hidden="true" />
                    Agregado
                  </>
                ) : (
                  <>
                    <ShoppingCart size={13} aria-hidden="true" />
                    Agregar
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
