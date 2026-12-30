import type { SyntheticEvent } from 'react'
import { MessageCircle, Minus, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '@/hooks/useCart'
import type { Product } from '@/types'
import { formatCurrency, getDiscountPercentage } from '@/utils/format'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './ProductCard.css'

const FALLBACK_IMAGE = '/images/cat-medicamentos.jpg'

interface ProductCardProps {
  product: Product
  compact?: boolean
}

function handleImageError(event: SyntheticEvent<HTMLImageElement>): void {
  const img = event.currentTarget
  if (img.dataset.fallbackApplied === 'true') return
  img.dataset.fallbackApplied = 'true'
  img.src = FALLBACK_IMAGE
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const { addItem, updateQuantity, getItemQuantity } = useCart()
  const quantityInCart = getItemQuantity(product.id)
  const discountPercent = getDiscountPercentage(
    product.price,
    product.originalPrice,
  )
  const hasPrice = Number.isFinite(product.price) && product.price > 0
  const isOutOfStock = product.trackInventory !== false && product.stock <= 0
  const inquiryLabel = product.code
    ? `${product.name} (Código: ${product.code})`
    : product.name
  const whatsappUrl = buildGeneralInquiryUrl(
    `precio y disponibilidad de ${inquiryLabel}`,
  )

  return (
    <article
      className={`product-card ${compact ? 'product-card--compact' : ''}`}
    >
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
          width={compact ? 148 : 168}
          height={compact ? 148 : 168}
          loading="lazy"
          onError={handleImageError}
        />
      </Link>

      <div className="product-card__body">
        <div className="product-card__top">
          {!compact &&
            (product.brand ||
              product.subcategory ||
              product.requiresPrescription) && (
              <div className="product-card__meta">
                {product.brand && (
                  <span className="product-card__brand-pill">
                    {product.brand}
                  </span>
                )}
                {product.subcategory && (
                  <span className="product-card__subcategory">
                    {product.subcategory}
                  </span>
                )}
                {product.requiresPrescription && (
                  <span className="product-card__rx-tag">Con receta</span>
                )}
              </div>
            )}

          <h3 className="product-card__title">
            <Link
              to={`/producto/${product.slug}`}
              className="product-card__title-link"
            >
              {product.name}
            </Link>
          </h3>

          {!compact && product.shortDescription && (
            <p className="product-card__description">
              {product.shortDescription}
            </p>
          )}
        </div>

        <div className="product-card__bottom">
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
                <MessageCircle size={13} aria-hidden="true" />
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
                  <Minus size={13} aria-hidden="true" />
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
                  <Plus size={13} aria-hidden="true" />
                </button>
              </div>
            ) : isOutOfStock ? (
              <button
                type="button"
                id={`product-add-${product.id}`}
                className="product-card__out-btn"
                disabled
                aria-label={`${product.name} agotado`}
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
