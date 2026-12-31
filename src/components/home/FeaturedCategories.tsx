import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CategoryIllustration } from '@/components/common/CategoryIcons'
import type { CategoryIllustrationId } from '@/components/common/CategoryIcons'
import './FeaturedCategories.css'

interface FeaturedCategoryCard {
  id: CategoryIllustrationId
  label: string
  to: string
  bannerImage: string
}

const FEATURED_CARDS: ReadonlyArray<FeaturedCategoryCard> = [
  {
    id: 'medicamentos',
    label: 'Medicamentos',
    to: '/catalogo?categoria=medicamentos',
    bannerImage: '/images/categories/medicamentos.webp',
  },
  {
    id: 'vitaminas',
    label: 'Vitaminas y Defensas',
    to: '/catalogo?categoria=vitaminas',
    bannerImage: '/images/categories/vitaminas.webp',
  },
  {
    id: 'cuidado-personal',
    label: 'Cuidado Personal',
    to: '/catalogo?categoria=cuidado-personal',
    bannerImage: '/images/categories/cuidado-personal.webp',
  },
  {
    id: 'mama-y-bebe',
    label: 'Mamá y Bebé',
    to: '/catalogo?categoria=mama-y-bebe',
    bannerImage: '/images/categories/mama-y-bebe.webp',
  },
  {
    id: 'primeros-auxilios',
    label: 'Primeros Auxilios',
    to: '/catalogo?categoria=primeros-auxilios',
    bannerImage: '/images/categories/primeros-auxilios.webp',
  },
  {
    id: 'ofertas',
    label: 'Ofertas Especiales',
    to: '/catalogo?filtro=ofertas',
    bannerImage: '/images/categories/ofertas-especiales.webp',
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
            >
              <div className="featured-cat-card__banner">
                <img
                  src={card.bannerImage}
                  alt=""
                  width={800}
                  height={320}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="featured-cat-card__banner-img"
                />
                <span className="featured-cat-card__icon featured-cat-card__icon--medallion">
                  <CategoryIllustration id={card.id} size={86} eager />
                </span>
              </div>
              <div className="featured-cat-card__body">
                <span className="featured-cat-card__label">{card.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
