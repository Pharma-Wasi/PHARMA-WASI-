import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CategoryIllustration } from '@/components/common/CategoryIcons'
import type { CategoryIllustrationId } from '@/components/common/CategoryIcons'
import './FeaturedCategories.css'

interface FeaturedCategoryCard {
  id: CategoryIllustrationId
  label: string
  to: string
  bg: string
  border: string
}

const FEATURED_CARDS: ReadonlyArray<FeaturedCategoryCard> = [
  {
    id: 'medicamentos',
    label: 'Medicamentos',
    to: '/catalogo?categoria=medicamentos',
    bg: '#f2f7fe',
    border: '#dce9fa',
  },
  {
    id: 'vitaminas',
    label: 'Vitaminas y Defensas',
    to: '/catalogo?categoria=vitaminas',
    bg: '#fff9ec',
    border: '#fae8be',
  },
  {
    id: 'cuidado-personal',
    label: 'Cuidado Personal',
    to: '/catalogo?categoria=cuidado-personal',
    bg: '#f0fbf9',
    border: '#d1efe9',
  },
  {
    id: 'mama-y-bebe',
    label: 'Mamá y Bebé',
    to: '/catalogo?categoria=mama-y-bebe',
    bg: '#f4f7fe',
    border: '#dfe7fa',
  },
  {
    id: 'primeros-auxilios',
    label: 'Primeros Auxilios',
    to: '/catalogo?categoria=primeros-auxilios',
    bg: '#fff4f4',
    border: '#f9dada',
  },
  {
    id: 'ofertas',
    label: 'Ofertas Especiales',
    to: '/catalogo?filtro=ofertas',
    bg: '#fff6ee',
    border: '#fadbc1',
  },
] as const

export function FeaturedCategories() {
  return (
    <section
      id="categorias-destacadas"
      className="featured-cats"
      aria-labelledby="featured-cats-heading"
    >
      <div className="container">
        <div className="featured-cats__header">
          <div>
            <h2 id="featured-cats-heading" className="featured-cats__title">
              Categorías Destacadas
            </h2>
            <p className="featured-cats__subtitle">
              Encuentra rápido lo que necesitas para tu salud y bienestar
            </p>
          </div>
          <Link to="/categorias" className="featured-cats__all-link">
            Ver todas las categorías
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="featured-cats__grid">
          {FEATURED_CARDS.map((card) => (
            <Link
              key={card.id}
              to={card.to}
              id={`home-featured-cat-${card.id}`}
              className="featured-cat-card"
              style={{
                backgroundColor: card.bg,
                borderColor: card.border,
              }}
            >
              <span
                className={`featured-cat-card__icon ${
                  card.id !== 'ofertas'
                    ? 'featured-cat-card__icon--medallion'
                    : ''
                }`}
              >
                <CategoryIllustration id={card.id} size={74} eager />
              </span>
              <span className="featured-cat-card__label">{card.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
