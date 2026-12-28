import { Minus, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '@/hooks/useCart'
import type { Product } from '@/types'
import { formatCurrency, getDiscountPercentage } from '@/utils/format'
import './ProductCard.css'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, updateQuantity, getItemQuantity } = useCart()
  const quantityInCart = getItemQuantity(product.id)
  const discountPercent = getDiscountPercentage(
    product.price,
    product.originalPrice,
  )
  const isOutOfStock = product.stock <= 0

  return (
    <article className="product-card">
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
          width={160}
          height={160}
        />
      </Link>

      <div className="product-card__body">
        <div className="product-card__top">
          <h3 className="product-card__title">
            <Link
              to={`/producto/${product.slug}`}
              className="product-card__title-link"
            >
              {product.name}
            </Link>
          </h3>
          {product.requiresPrescription && (
            <span className="product-card__rx-tag">Con receta</span>
          )}
        </div>

        <div className="product-card__bottom">
          <div className="product-card__pricing">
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
          </div>

          <div className="product-card__action">
            {quantityInCart > 0 ? (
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
                  disabled={quantityInCart >= product.stock}
                  onClick={() => updateQuantity(product.id, quantityInCart + 1)}
                  aria-label={`Agregar otra unidad de ${product.name}`}
                >
                  <Plus size={13} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                id={`product-add-${product.id}`}
                className="btn btn-primary btn-sm product-card__add-btn"
                disabled={isOutOfStock}
                onClick={() => addItem(product, 1)}
                aria-label={`Agregar ${product.name} al carrito`}
              >
                {isOutOfStock ? 'Agotado' : 'Agregar'}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
