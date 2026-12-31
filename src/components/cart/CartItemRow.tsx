import { Minus, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { UiIcon3D } from '@/components/common/UiIcon3D'
import type { CartItem } from '@/types'
import { formatCurrency } from '@/utils/format'
import './CartItemRow.css'

interface CartItemRowProps {
  item: CartItem
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
  onNavigate?: () => void
  compact?: boolean
}

export function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
  onNavigate,
  compact = false,
}: CartItemRowProps) {
  const { product, quantity } = item
  const lineTotal = product.price * quantity

  return (
    <article
      className={`cart-item ${compact ? 'cart-item--compact' : ''}`}
    >
      <Link
        to={`/producto/${product.slug}`}
        className="cart-item__media"
        onClick={onNavigate}
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={product.image}
          alt={product.name}
          className="cart-item__image"
          width={96}
          height={72}
        />
      </Link>

      <div className="cart-item__content">
        <div className="cart-item__header">
          <div>
            <Link
              to={`/producto/${product.slug}`}
              className="cart-item__title"
              onClick={onNavigate}
            >
              {product.name}
            </Link>
            <p className="cart-item__meta">{product.presentation}</p>
            {product.requiresPrescription && (
              <span className="badge badge-rx cart-item__rx-badge">
                <UiIcon3D name="receta" size={15} variant="badge" />
                Requiere receta
              </span>
            )}
          </div>

          <button
            type="button"
            className="cart-item__remove"
            onClick={() => onRemove(product.id)}
            aria-label={`Eliminar ${product.name} del carrito`}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="cart-item__footer">
          <div className="cart-item__stepper">
            <button
              type="button"
              className="cart-item__step-btn"
              onClick={() => onUpdateQuantity(product.id, quantity - 1)}
              aria-label={`Disminuir cantidad de ${product.name}`}
            >
              <Minus size={14} aria-hidden="true" />
            </button>
            <span className="cart-item__qty" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              className="cart-item__step-btn"
              disabled={quantity >= product.stock}
              onClick={() => onUpdateQuantity(product.id, quantity + 1)}
              aria-label={`Aumentar cantidad de ${product.name}`}
            >
              <Plus size={14} aria-hidden="true" />
            </button>
          </div>

          <div className="cart-item__prices">
            <span className="cart-item__unit">
              {formatCurrency(product.price)} c/u
            </span>
            <strong className="cart-item__total">
              {formatCurrency(lineTotal)}
            </strong>
          </div>
        </div>
      </div>
    </article>
  )
}
