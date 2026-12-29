import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { CategoryInfo, ProductCategoryId } from '@/types'
import './CategoryShowcase.css'

export type ShowcasePill = 'all' | 'ofertas' | ProductCategoryId

interface CategoryShowcaseProps {
  categories: CategoryInfo[]
  selectedCategory: ProductCategoryId | 'all'
  onlyOffers: boolean
  isLoading?: boolean
  onSelectPill: (pill: ShowcasePill) => void
  onSelectCategory: (category: ProductCategoryId) => void
}

export function CategoryShowcase({
  categories,
  selectedCategory,
  onlyOffers,
  isLoading = false,
  onSelectPill,
  onSelectCategory,
}: CategoryShowcaseProps) {
  const quickPills: Array<{ id: ShowcasePill; label: string }> = [
    { id: 'all', label: 'Todos' },
    ...categories.slice(0, 3).map((category) => ({
      id: category.id as ShowcasePill,
      label: category.shortName,
    })),
    { id: 'ofertas', label: 'Ofertas' },
  ]

  function isPillActive(id: ShowcasePill): boolean {
    if (id === 'ofertas') return onlyOffers
    if (id === 'all') return !onlyOffers && selectedCategory === 'all'
    return !onlyOffers && selectedCategory === id
  }

  return (
    <section
      className="category-showcase"
      aria-labelledby="category-showcase-heading"
    >
      <div className="container">
        <div className="category-showcase__header">
          <div className="category-showcase__title-row">
            <h2
              id="category-showcase-heading"
              className="category-showcase__title"
            >
              Explorar por Categoría
            </h2>

            <div
              className="category-showcase__pills"
              role="group"
              aria-label="Filtros rápidos de categoría"
            >
              {quickPills.map((pill) => {
                const active = isPillActive(pill.id)
                return (
                  <button
                    key={pill.id}
                    type="button"
                    id={`home-pill-${pill.id}`}
                    className={`showcase-pill ${
                      active ? 'showcase-pill--active' : ''
                    }`}
                    aria-pressed={active}
                    onClick={() => onSelectPill(pill.id)}
                  >
                    {pill.label}
                  </button>
                )
              })}
            </div>
          </div>

          <Link to="/catalogo" className="category-showcase__all-link">
            Ver todas
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="category-showcase__status" role="status">
            Cargando categorías…
          </div>
        ) : categories.length > 0 ? (
          <div className="category-showcase__grid">
            {categories.map((category) => {
              const isActive = !onlyOffers && selectedCategory === category.id
              return (
                <button
                  key={category.id}
                  type="button"
                  id={`home-cat-card-${category.id}`}
                  className={`showcase-card ${
                    isActive ? 'showcase-card--active' : ''
                  }`}
                  aria-pressed={isActive}
                  onClick={() => onSelectCategory(category.id)}
                >
                  <span className="showcase-card__media">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="showcase-card__image"
                      width={512}
                      height={512}
                    />
                  </span>
                  <span className="showcase-card__title">{category.name}</span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="category-showcase__status" role="status">
            Aún no hay categorías disponibles para mostrar.
          </div>
        )}
      </div>
    </section>
  )
}
