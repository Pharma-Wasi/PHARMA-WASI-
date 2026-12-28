import { ArrowRight, ShieldCheck, Stethoscope, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { APP_CONFIG } from '@/config/app.config'
import { formatCurrency } from '@/utils/format'
import './HeroSection.css'

const TRUST_ITEMS = [
  {
    icon: Truck,
    title: 'Entrega rápida',
    detail: 'Directo a tu hogar',
  },
  {
    icon: ShieldCheck,
    title: 'Registro verificado',
    detail: 'Productos originales',
  },
  {
    icon: Stethoscope,
    title: 'Guía farmacéutica',
    detail: 'Atención cercana',
  },
] as const

export function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="container hero__grid">
        <div className="hero__content">
          <p className="hero__eyebrow">{APP_CONFIG.name} · Farmacia del Hogar</p>
          <h1 id="hero-heading" className="hero__title">
            {APP_CONFIG.slogan}
          </h1>
          <p className="hero__subtitle">
            Encuentra medicamentos esenciales, vitaminas, dermocosmética y
            artículos de botiquín seleccionados con criterio clínico para cuidar
            a quienes más quieres, sin salir de casa.
          </p>

          <div className="hero__actions">
            <Link
              to="/catalogo"
              id="hero-catalog-cta"
              className="btn btn-primary btn-lg"
            >
              Explorar catálogo
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              to="/nosotros"
              id="hero-about-cta"
              className="btn btn-secondary btn-lg"
            >
              Conoce {APP_CONFIG.name}
            </Link>
          </div>

          <ul className="hero__trust" aria-label="Garantías de Pharma-Wasi">
            {TRUST_ITEMS.map(({ icon: Icon, title, detail }) => (
              <li key={title} className="hero__trust-item">
                <span className="hero__trust-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span>
                  <strong className="hero__trust-title">{title}</strong>
                  <span className="hero__trust-detail">{detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero__media">
          <figure className="hero__figure">
            <img
              src="/images/hero-pharmacy.jpg"
              alt="Frascos ámbar, empaques farmacéuticos y hojas de eucalipto sobre mesón cálido de Pharma-Wasi"
              className="hero__image"
              width={1200}
              height={900}
            />
          </figure>
          <div className="hero__callout">
            <span className="hero__callout-label">Envío gratuito</span>
            <p className="hero__callout-text">
              En pedidos desde{' '}
              <strong>{formatCurrency(APP_CONFIG.freeShippingThreshold)}</strong>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
