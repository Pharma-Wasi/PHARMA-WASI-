import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import './QuickCategories.css'

function MedicationsIcon() {
  return (
    <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="11" y="13" width="18" height="25" rx="4" fill="#B45309" />
      <rect x="11" y="20" width="18" height="12" fill="#F8FAFC" />
      <rect x="14" y="23" width="9" height="2" rx="1" fill="#0284C7" />
      <rect x="14" y="27" width="12" height="2" rx="1" fill="#CBD5E1" />
      <rect x="10" y="9" width="20" height="5" rx="2" fill="#0A2540" />
      <rect x="13" y="14" width="3" height="22" rx="1.5" fill="#D97706" opacity="0.55" />
      <g transform="rotate(-32 34 32)">
        <rect x="27" y="29" width="14" height="7" rx="3.5" fill="#0284C7" />
        <path d="M34 29H37.5C39.433 29 41 30.567 41 32.5C41 34.433 39.433 36 37.5 36H34V29Z" fill="#F97316" />
        <rect x="29" y="30.5" width="4" height="1.6" rx="0.8" fill="#E0F2FE" opacity="0.85" />
      </g>
      <circle cx="33" cy="20" r="3" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.2" />
    </svg>
  )
}

function OffersIcon() {
  return (
    <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <g transform="rotate(14 31 24)">
        <path
          d="M21 12H31.5L39 19.5V34C39 35.6569 37.6569 37 36 37H21C19.3431 37 18 35.6569 18 34V15C18 13.3431 19.3431 12 21 12Z"
          fill="#FFEDD5"
          stroke="#F97316"
          strokeWidth="1.5"
        />
      </g>
      <g transform="rotate(-12 21 24)">
        <path
          d="M11 11H23.5L31 18.5V35C31 36.6569 29.6569 38 28 38H11C9.34315 38 8 36.6569 8 35V14C8 12.3431 9.34315 11 11 11Z"
          fill="#F97316"
        />
        <circle cx="14.5" cy="17.5" r="2.2" fill="#FFFFFF" />
        <circle cx="16.5" cy="26.5" r="2.1" stroke="#FFFFFF" strokeWidth="1.7" />
        <circle cx="24" cy="31.5" r="2.1" stroke="#FFFFFF" strokeWidth="1.7" />
        <path d="M24.2 25L16.3 33" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
      </g>
    </svg>
  )
}

function UnitBlisterIcon() {
  return (
    <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <g transform="rotate(-18 24 24)">
        <rect x="12" y="7" width="24" height="34" rx="4" fill="#E2ECF5" stroke="#94A3B8" strokeWidth="1.4" />
        <rect x="15" y="10" width="18" height="28" rx="2.5" fill="#F8FBFF" />
        <circle cx="19.5" cy="15.5" r="3" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="0.9" />
        <circle cx="28.5" cy="15.5" r="3" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="0.9" />
        <circle cx="19.5" cy="24" r="3" fill="#0284C7" fillOpacity="0.22" stroke="#0284C7" strokeWidth="1" />
        <circle cx="28.5" cy="24" r="3" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="0.9" />
        <circle cx="19.5" cy="32.5" r="3" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="0.9" />
        <circle cx="28.5" cy="32.5" r="3" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="0.9" />
      </g>
    </svg>
  )
}

function PersonalCareIcon() {
  return (
    <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="12" y="15" width="16" height="24" rx="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.3" />
      <rect x="17" y="10" width="6" height="5" rx="1" fill="#0284C7" />
      <path d="M14 10H28L27 12H15L14 10Z" fill="#0A2540" />
      <rect x="15" y="23" width="10" height="9" rx="2" fill="#FFFFFF" />
      <path d="M20 25V30M17.5 27.5H22.5" stroke="#0284C7" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="27" y="23" width="11" height="16" rx="2.5" fill="#F8FAFC" stroke="#0284C7" strokeWidth="1.3" />
      <rect x="30" y="19.5" width="5" height="3.5" rx="1" fill="#0284C7" />
      <path d="M32.5 28V33.5M29.75 30.75H35.25" stroke="#0284C7" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

const QUICK_CATEGORIES = [
  {
    id: 'medicamentos',
    label: 'Medicamentos',
    to: '/catalogo?categoria=medicamentos',
    icon: MedicationsIcon,
  },
  {
    id: 'ofertas',
    label: 'Ofertas',
    to: '/catalogo?filtro=ofertas',
    icon: OffersIcon,
  },
  {
    id: 'unidad',
    label: 'Por Unidad',
    to: '/catalogo?filtro=unidad',
    icon: UnitBlisterIcon,
  },
  {
    id: 'cuidado-personal',
    label: 'Cuidado Personal',
    to: '/catalogo?categoria=cuidado-personal',
    icon: PersonalCareIcon,
  },
] as const

export function QuickCategories() {
  return (
    <section
      id="categorias"
      className="quick-cats"
      aria-labelledby="quick-cats-heading"
    >
      <div className="container">
        <div className="quick-cats__header">
          <h2 id="quick-cats-heading" className="quick-cats__title">
            ¿Qué necesitas hoy?
          </h2>
          <Link to="/catalogo" className="quick-cats__all-link">
            Explorar todas las categorías
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="quick-cats__grid">
          {QUICK_CATEGORIES.map(({ id, label, to, icon: Icon }) => (
            <Link
              key={id}
              to={to}
              id={`quick-cat-${id}`}
              className="quick-cat-card"
            >
              <span className="quick-cat-card__icon">
                <Icon />
              </span>
              <span className="quick-cat-card__label">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
