import { FileText, Minus, Plus, ShoppingBag, Star } from 'lucide-react'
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
      <div className="product-card__media">
        <Link
          to={`/producto/${product.slug}`}
          className="product-card__image-link"
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            src={product.image}
            alt={product.name}
            className="product-card__image"
            loading="lazy"
            width={600}
            height={450}
          />
        </Link>

        <div className="product-card__badges">
          <span
            className={`badge ${
              product.requiresPrescription ? 'badge-rx' : 'badge-otc'
            }`}
          >
            {product.requiresPrescription ? (
              <>
                <FileText size={12} aria-hidden="true" />
                Con receta
              </>
            ) : (
              'Venta libre'
            )}
          </span>
          {discountPercent !== null && (
            <span className="badge badge-discount">-{discountPercent}%</span>
          )}
        </div>
      </div>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span className="product-card__lab">{product.laboratory}</span>
          <span
            className="product-card__rating"
            aria-label={`Calificación ${product.rating.toFixed(1)} de 5`}
          >
            <Star size={13} fill="currentColor" aria-hidden="true" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="product-card__title">
          <Link
            to={`/producto/${product.slug}`}
            className="product-card__title-link"
          >
            {product.name}
          </Link>
        </h3>

        <p className="product-card__ingredient">{product.activeIngredient}</p>
        <p className="product-card__presentation">{product.presentation}</p>

        <div className="product-card__footer">
          <div className="product-card__pricing">
            <span className="product-card__price">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && (
              <span className="product-card__original-price">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
            <span
              className={`product-card__stock ${
                product.stock <= 10 ? 'product-card__stock--low' : ''
              }`}
            >
              {isOutOfStock
                ? 'Agotado'
                : product.stock <= 10
                  ? `Últimas ${product.stock} und.`
                  : 'Disponible'}
            </span>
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
                  <Minus size={14} aria-hidden="true" />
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
                  <Plus size={14} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                id={`product-add-${product.id}`}
                className="btn btn-primary btn-sm"
                disabled={isOutOfStock}
                onClick={() => addItem(product, 1)}
                aria-label={`Agregar ${product.name} al carrito`}
              >
                <ShoppingBag size={14} aria-hidden="true" />
                Agregar
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
