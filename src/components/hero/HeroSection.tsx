import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Check,
  Search,
  ShieldCheck,
  Stethoscope,
  Truck,
  Upload,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { APP_CONFIG } from '@/config/app.config'
import { usePrescriptionModal } from '@/hooks/usePrescriptionModal'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './HeroSection.css'

interface HeroSectionProps {
  onSearch?: (query: string) => void
  onQuickFilter?: (term: string) => void
}

const TRUST_INDICATORS = [
  { icon: Truck, label: 'Entrega rápida a domicilio' },
  { icon: Stethoscope, label: 'Atención por farmacéuticos' },
  { icon: ShieldCheck, label: 'Productos originales y garantizados' },
] as const

const POPULAR_TERMS = ['Paracetamol', 'Vitaminas', 'Pañales'] as const

export function HeroSection({ onSearch, onQuickFilter }: HeroSectionProps) {
  const { openModal } = usePrescriptionModal()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = query.trim()
    if (onSearch) {
      onSearch(trimmed)
    } else if (trimmed) {
      navigate(`/catalogo?q=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/catalogo')
    }
  }

  function handlePopularClick(term: string) {
    setQuery(term)
    if (onQuickFilter) {
      onQuickFilter(term)
    } else {
      navigate(`/catalogo?q=${encodeURIComponent(term)}`)
    }
  }

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="container hero__grid">
        <div className="hero__content">
          <p className="hero__badge">
            <span className="hero__badge-check" aria-hidden="true">
              <Check size={12} strokeWidth={3} />
            </span>
            {APP_CONFIG.slogan.toUpperCase()}
          </p>

          <h1 id="hero-heading" className="hero__title">
            Tu salud en casa, simple y sin esperas.
          </h1>

          <p className="hero__subtitle">
            Encuentra lo que necesitas o envíanos tu receta médica. Preparamos
            tu pedido y te asesoramos por WhatsApp.
          </p>

          {/* Tarjeta Dual Blanca fiel al mockup */}
          <div className="hero-dual-card">
            <div className="hero-dual-card__rx">
              <h2 className="hero-dual-card__heading">Sube tu Receta</h2>
              <button
                type="button"
                id="hero-upload-rx-btn"
                className="hero-dual-card__upload-btn"
                onClick={openModal}
              >
                <Upload size={16} aria-hidden="true" />
                Subir Foto / PDF
              </button>
              <p className="hero-dual-card__hint">Cotizamos en minutos</p>
            </div>

            <div className="hero-dual-card__divider" aria-hidden="true" />

            <div className="hero-dual-card__search">
              <h2 className="hero-dual-card__heading">O busca tu medicamento...</h2>
              <form
                className="hero-dual-card__form"
                role="search"
                onSubmit={handleSubmit}
              >
                <div className="hero-dual-card__input-wrap">
                  <Search
                    className="hero-dual-card__search-icon"
                    size={16}
                    aria-hidden="true"
                  />
                  <input
                    id="hero-search-input"
                    type="search"
                    className="hero-dual-card__input"
                    placeholder="busca tu medicamento..."
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    aria-label="Buscar medicamento"
                  />
                </div>
                <button
                  type="submit"
                  id="hero-search-btn"
                  className="btn btn-primary hero-dual-card__submit"
                >
                  Buscar
                </button>
              </form>

              <p className="hero-dual-card__popular">
                <span>Popular:</span>{' '}
                {POPULAR_TERMS.map((term, idx) => (
                  <span key={term}>
                    <button
                      type="button"
                      id={`hero-popular-${term.toLowerCase()}`}
                      className="hero-dual-card__popular-link"
                      onClick={() => handlePopularClick(term)}
                    >
                      {term}
                    </button>
                    {idx < POPULAR_TERMS.length - 1 ? ' · ' : ' · '}
                  </span>
                ))}
                <a
                  href={buildGeneralInquiryUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-dual-card__popular-link hero-dual-card__popular-wa"
                >
                  Pedir por WhatsApp
                </a>
              </p>
            </div>
          </div>

          <ul className="hero__trust" aria-label="Garantías de Pharma-Wasi">
            {TRUST_INDICATORS.map(({ icon: Icon, label }) => (
              <li key={label} className="hero__trust-item">
                <Icon size={16} className="hero__trust-icon" aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero__media">
          <img
            src="/images/hero-pharmacist.jpg"
            alt="Farmacéutica de Pharma-Wasi preparando un pedido a domicilio en Cochabamba"
            className="hero__image"
            width={1200}
            height={900}
          />
        </div>
      </div>
    </section>
  )
}
