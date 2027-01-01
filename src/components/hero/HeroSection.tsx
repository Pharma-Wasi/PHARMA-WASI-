import { useState } from 'react'
import type { FormEvent } from 'react'
import { Check, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { APP_CONFIG } from '@/config/app.config'
import './HeroSection.css'

const TRUST_ROW_PRIMARY = [
  'Envíos rápidos en Sacaba y Cochabamba',
  'Atención farmacéutica profesional',
] as const

const TRUST_ROW_SECONDARY = [
  'Control de presión arterial',
  'Control de peso',
  'Control de glucosa',
] as const

export function HeroSection() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = query.trim()
    if (trimmed) {
      navigate(`/catalogo?q=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/catalogo')
    }
  }

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero__media" aria-hidden="true">
        <img
          src="/images/hero-pharmacist.jpg"
          alt=""
          className="hero__image"
          width={1200}
          height={900}
        />
        <div className="hero__overlay" />
      </div>

      <div className="container hero__inner">
        <div className="hero__content">
          <p className="hero__badge">
            <span className="hero__badge-check" aria-hidden="true">
              <Check size={12} strokeWidth={3} />
            </span>
            {APP_CONFIG.slogan.toUpperCase()}
          </p>

          <h1 id="hero-heading" className="hero__title">
            Tu salud en casa,
            <br />
            simple y sin esperas.
          </h1>

          <p className="hero__subtitle">
            Encuentra lo que necesitas o envíanos tu receta médica. Preparamos
            tu pedido y te asesoramos por WhatsApp.
          </p>

          <div className="hero__search-wrap">
            <div className="hero__wasi-slot" aria-hidden="true">
              <img
                src="/images/wasi-hero.webp"
                alt=""
                aria-hidden="true"
                className="hero__wasi"
                width={64}
                height={102}
                decoding="async"
              />
            </div>

            <form
              className="hero__search"
              role="search"
              onSubmit={handleSubmit}
              aria-label="Buscar medicamentos en Pharma-Wasi"
            >
              <Search
                className="hero__search-icon"
                size={20}
                aria-hidden="true"
              />
              <input
                id="hero-search-input"
                type="search"
                className="hero__search-input"
                placeholder="Busca tu medicamento..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Busca tu medicamento"
              />
              <button
                type="submit"
                id="hero-search-btn"
                className="btn btn-primary hero__search-btn"
              >
                Buscar
              </button>
            </form>
          </div>

          <div className="hero__trust-groups" aria-label="Servicios y beneficios de Pharma-Wasi">
            <ul className="hero__trust-row">
              {TRUST_ROW_PRIMARY.map((label) => (
                <li key={label} className="hero__trust-item">
                  <Check
                    size={15}
                    strokeWidth={2.8}
                    className="hero__trust-check"
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
            <ul className="hero__trust-row">
              {TRUST_ROW_SECONDARY.map((label) => (
                <li key={label} className="hero__trust-item">
                  <Check
                    size={15}
                    strokeWidth={2.8}
                    className="hero__trust-check"
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="hero__mobile-media">
        <img
          src="/images/hero-pharmacist.jpg"
          alt="Farmacéutica de Pharma-Wasi preparando un pedido en Sacaba y Cochabamba"
          className="hero__mobile-image"
          width={1200}
          height={900}
        />
      </div>
    </section>
  )
}
