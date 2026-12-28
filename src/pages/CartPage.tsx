import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { CartItemRow } from '@/components/cart/CartItemRow'
import { useCart } from '@/hooks/useCart'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { formatCurrency } from '@/utils/format'
import './CartPage.css'

interface OrderConfirmation {
  reference: string
  customerName: string
  address: string
  total: number
  hasPrescriptionItems: boolean
}

function generateReference(): string {
  const digits = Math.floor(100000 + Math.random() * 900000)
  return `PW-${digits}`
}

export default function CartPage() {
  useDocumentMeta({
    title: 'Mi carrito',
    description: 'Revisa los productos de tu carrito y confirma tu reserva de demostración en Pharma-Wasi.',
  })

  const { items, summary, updateQuantity, removeItem, clearCart } = useCart()
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null)

  function handleCheckoutSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!customerName.trim() || !phone.trim() || !address.trim()) return

    setConfirmation({
      reference: generateReference(),
      customerName: customerName.trim(),
      address: address.trim(),
      total: summary.total,
      hasPrescriptionItems: summary.hasPrescriptionItems,
    })
    clearCart()
  }

  if (confirmation) {
    return (
      <section className="container cart-page">
        <div className="cart-confirmation" role="status">
          <span className="cart-confirmation__icon" aria-hidden="true">
            <CheckCircle2 size={34} />
          </span>
          <span className="badge badge-neutral">Simulación de demostración</span>
          <h1 className="cart-confirmation__title">
            Reserva registrada con éxito
          </h1>
          <p className="cart-confirmation__ref">
            Número de referencia:{' '}
            <strong id="order-confirmation-ref">{confirmation.reference}</strong>
          </p>
          <p className="cart-confirmation__text">
            Gracias, <strong>{confirmation.customerName}</strong>. Registramos tu
            solicitud por <strong>{formatCurrency(confirmation.total)}</strong>{' '}
            para entrega en <strong>{confirmation.address}</strong>. Este flujo
            opera en modo demostración sin cobros reales ni envío físico.
          </p>
          {confirmation.hasPrescriptionItems && (
            <div className="cart-page__rx-notice" role="note">
              <AlertCircle size={18} aria-hidden="true" />
              <p>
                En una operación real, nuestro equipo farmacéutico se pondría en
                contacto para validar la receta médica vigente de los productos
                sujetos a prescripción.
              </p>
            </div>
          )}
          <div className="cart-confirmation__actions">
            <Link to="/catalogo" className="btn btn-primary btn-lg">
              Seguir explorando
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/" className="btn btn-secondary btn-lg">
              Volver al inicio
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div className="cart-page-wrapper">
      <header className="cart-page-header">
        <div className="container">
          <span className="section-eyebrow">Resumen de pedido</span>
          <h1 className="cart-page-header__title">Tu carrito</h1>
          <p className="cart-page-header__subtitle">
            Revisa cantidades, disponibilidad y datos de entrega antes de
            confirmar tu reserva de prueba.
          </p>
        </div>
      </header>

      <section className="container cart-page">
        {items.length === 0 ? (
          <div className="cart-empty">
            <span className="cart-empty__icon" aria-hidden="true">
              <ShoppingBag size={30} />
            </span>
            <h2 className="cart-empty__title">Aún no tienes productos</h2>
            <p className="cart-empty__text">
              Explora medicamentos de venta libre, vitaminas, dermocosmética y
              artículos de botiquín para completar el pedido de tu hogar.
            </p>
            <Link to="/catalogo" className="btn btn-primary btn-lg">
              Explorar catálogo
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-layout__items">
              <div className="cart-layout__bar">
                <p className="cart-layout__count">
                  <strong>{summary.itemCount}</strong>{' '}
                  {summary.itemCount === 1 ? 'artículo' : 'artículos'} en tu
                  carrito
                </p>
                <button
                  type="button"
                  id="cart-clear-all-btn"
                  className="btn btn-danger-ghost btn-sm"
                  onClick={clearCart}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  Vaciar carrito
                </button>
              </div>

              <div className="cart-shipping-card">
                <p className="cart-shipping-card__text">
                  <Truck size={16} aria-hidden="true" />
                  {summary.freeShippingRemaining > 0 ? (
                    <>
                      Agrega{' '}
                      <strong>
                        {formatCurrency(summary.freeShippingRemaining)}
                      </strong>{' '}
                      más para obtener envío gratuito.
                    </>
                  ) : (
                    <strong>
                      ¡Listo! Tu pedido califica para envío gratuito.
                    </strong>
                  )}
                </p>
                <div
                  className="shipping-progress"
                  role="progressbar"
                  aria-valuenow={summary.freeShippingProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progreso de envío gratuito"
                >
                  <span
                    className="shipping-progress__fill"
                    style={{ width: `${summary.freeShippingProgress}%` }}
                  />
                </div>
              </div>

              {summary.hasPrescriptionItems && (
                <div className="cart-page__rx-notice" role="note">
                  <AlertCircle size={18} aria-hidden="true" />
                  <p>
                    Tu carrito incluye medicamentos que{' '}
                    <strong>requieren receta médica</strong>. La entrega final
                    siempre queda sujeta a validación farmacéutica.
                  </p>
                </div>
              )}

              <ul className="cart-list">
                {items.map((item) => (
                  <li key={item.product.id}>
                    <CartItemRow
                      item={item}
                      onUpdateQuantity={updateQuantity}
                      onRemove={removeItem}
                    />
                  </li>
                ))}
              </ul>
            </div>

            <aside className="cart-summary-card" aria-label="Resumen y reserva">
              <h2 className="cart-summary-card__title">Resumen del pedido</h2>
              <dl className="cart-summary-card__totals">
                <div className="cart-summary-card__row">
                  <dt>Subtotal</dt>
                  <dd>{formatCurrency(summary.subtotal)}</dd>
                </div>
                <div className="cart-summary-card__row">
                  <dt>Envío estimado</dt>
                  <dd>
                    {summary.shippingCost === 0
                      ? 'Gratis'
                      : formatCurrency(summary.shippingCost)}
                  </dd>
                </div>
                <div className="cart-summary-card__row cart-summary-card__row--total">
                  <dt>Total</dt>
                  <dd>{formatCurrency(summary.total)}</dd>
                </div>
              </dl>

              <form
                className="cart-checkout-form"
                onSubmit={handleCheckoutSubmit}
              >
                <p className="cart-checkout-form__heading">
                  Datos de entrega (reserva de demostración)
                </p>

                <div>
                  <label htmlFor="checkout-name" className="field-label">
                    Nombre completo
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    className="field-input"
                    placeholder="Ej. María Fernanda Quispe"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="field-label">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    className="field-input"
                    placeholder="Ej. +591 712 34 567"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="checkout-address" className="field-label">
                    Dirección de entrega
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    className="field-input"
                    placeholder="Zona, calle y número de domicilio"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="checkout-notes" className="field-label">
                    Notas opcionales
                  </label>
                  <textarea
                    id="checkout-notes"
                    className="field-textarea"
                    rows={2}
                    placeholder="Indicaciones para el reparto o consulta farmacéutica"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  id="cart-submit-demo-btn"
                  className="btn btn-primary btn-lg btn-block"
                >
                  Confirmar reserva demo
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                <p className="cart-checkout-form__disclaimer">
                  Simulación local sin pagos en línea ni envío real.
                </p>
              </form>
            </aside>
          </div>
        )}
      </section>
    </div>
  )
}
