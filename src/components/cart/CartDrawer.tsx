import { useEffect } from 'react'
import {
  AlertCircle,
  ArrowRight,
  MessageCircle,
  ShoppingCart,
  Truck,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '@/hooks/useCart'
import { formatCurrency } from '@/utils/format'
import { buildCartOrderMessage, buildWhatsAppUrl } from '@/utils/whatsapp'
import { CartItemRow } from './CartItemRow'
import './CartDrawer.css'

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    summary,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart()

  useEffect(() => {
    if (!isDrawerOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeDrawer()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isDrawerOpen, closeDrawer])

  if (!isDrawerOpen) return null

  const whatsappOrderUrl = buildWhatsAppUrl(
    buildCartOrderMessage(items, summary),
  )

  return (
    <div className="cart-drawer-root">
      <div
        className="cart-drawer__backdrop"
        onClick={closeDrawer}
        aria-hidden="true"
      />
      <aside
        id="cart-drawer-panel"
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <header className="cart-drawer__header">
          <div className="cart-drawer__heading-wrap">
            <ShoppingCart size={20} aria-hidden="true" />
            <h2 id="cart-drawer-title" className="cart-drawer__title">
              Tu carrito
              <span className="cart-drawer__count">({summary.itemCount})</span>
            </h2>
          </div>
          <button
            type="button"
            id="cart-drawer-close-btn"
            className="cart-drawer__close"
            onClick={closeDrawer}
            aria-label="Cerrar carrito"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="cart-drawer__empty">
            <span className="cart-drawer__empty-icon" aria-hidden="true">
              <ShoppingCart size={28} />
            </span>
            <h3 className="cart-drawer__empty-title">Tu carrito está vacío</h3>
            <p className="cart-drawer__empty-text">
              Agrega medicamentos, vitaminas o cuidado personal para armar tu
              pedido en Bolivianos y enviarlo por WhatsApp.
            </p>
            <Link
              to="/catalogo"
              className="btn btn-primary"
              onClick={closeDrawer}
            >
              Ir al catálogo
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-drawer__body">
              <div className="cart-drawer__shipping">
                <p className="cart-drawer__shipping-text">
                  <Truck size={15} aria-hidden="true" />
                  {summary.freeShippingRemaining > 0 ? (
                    <>
                      Te faltan{' '}
                      <strong>
                        {formatCurrency(summary.freeShippingRemaining)}
                      </strong>{' '}
                      para envío gratuito en Cochabamba.
                    </>
                  ) : (
                    <strong>¡Tienes envío gratuito en Cochabamba!</strong>
                  )}
                </p>
                <div
                  className="shipping-progress"
                  role="progressbar"
                  aria-valuenow={summary.freeShippingProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progreso hacia envío gratuito"
                >
                  <span
                    className="shipping-progress__fill"
                    style={{ width: `${summary.freeShippingProgress}%` }}
                  />
                </div>
              </div>

              {summary.hasPrescriptionItems && (
                <div className="cart-drawer__rx-notice" role="note">
                  <AlertCircle size={16} aria-hidden="true" />
                  <p>
                    Incluye productos con receta médica. Nuestro equipo
                    farmacéutico solicitará la prescripción vigente por WhatsApp.
                  </p>
                </div>
              )}

              <ul className="cart-drawer__list">
                {items.map((item) => (
                  <li key={item.product.id}>
                    <CartItemRow
                      item={item}
                      compact
                      onUpdateQuantity={updateQuantity}
                      onRemove={removeItem}
                      onNavigate={closeDrawer}
                    />
                  </li>
                ))}
              </ul>
            </div>

            <footer className="cart-drawer__footer">
              <dl className="cart-drawer__totals">
                <div className="cart-drawer__row">
                  <dt>Subtotal</dt>
                  <dd>{formatCurrency(summary.subtotal)}</dd>
                </div>
                <div className="cart-drawer__row">
                  <dt>Envío estimado</dt>
                  <dd>
                    {summary.shippingCost === 0
                      ? 'Gratis'
                      : formatCurrency(summary.shippingCost)}
                  </dd>
                </div>
                <div className="cart-drawer__row cart-drawer__row--total">
                  <dt>Total</dt>
                  <dd className="cart-drawer__total-amount">
                    {formatCurrency(summary.total)}
                  </dd>
                </div>
              </dl>

              <div className="cart-drawer__actions">
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="cart-drawer-whatsapp-btn"
                  className="btn btn-whatsapp btn-block"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  Enviar pedido por WhatsApp
                </a>
                <Link
                  to="/carrito"
                  id="cart-drawer-view-full-btn"
                  className="btn btn-secondary btn-block"
                  onClick={closeDrawer}
                >
                  Ver carrito completo
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
