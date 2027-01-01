import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, ChevronRight, Search, Star, Tag } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { CategoryIllustration } from '@/components/common/CategoryIcons'
import { WasiEmptyState } from '@/components/common/WasiEmptyState'
import { APP_CONFIG } from '@/config/app.config'
import {
  UNIFIED_CATEGORIES,
  countProductsByUnifiedCategory,
  resolveUnifiedCategoryId,
} from '@/config/categories'
import type { UnifiedCategoryId } from '@/config/categories'
import { useCatalogData } from '@/hooks/useCatalogData'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { normalizeSearchText } from '@/utils/format'
import './CategoriesPage.css'

type CategoryPillFilter =
  | 'all'
  | 'medicamentos'
  | 'otc'
  | 'rx'
  | 'bienestar'

const PILL_FILTERS: ReadonlyArray<{ id: CategoryPillFilter; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'medicamentos', label: 'Medicamentos' },
  { id: 'otc', label: 'Venta Libre' },
  { id: 'rx', label: 'Recetados' },
  { id: 'bienestar', label: 'Salud y Bienestar' },
]

function buildCatalogLink(
  categoryId: UnifiedCategoryId,
  pill: CategoryPillFilter,
  onlyOffers: boolean,
  onlyFeatured: boolean,
  query: string,
): string {
  const params = new URLSearchParams()
  params.set('categoria', categoryId)
  if (pill === 'otc') params.set('receta', 'otc')
  if (pill === 'rx') params.set('receta', 'rx')
  if (onlyOffers) params.set('filtro', 'ofertas')
  if (onlyFeatured) params.set('destacados', '1')
  if (query.trim()) params.set('q', query.trim())
  return `/catalogo?${params.toString()}`
}

export default function CategoriesPage() {
  useDocumentMeta({
    title: `Categorías de Productos | ${APP_CONFIG.name}`,
    description:
      'Explora nuestro catálogo por especialidades y categorías en Pharma-Wasi, Sacaba y Cochabamba.',
  })

  const navigate = useNavigate()
  const { products, isLoading } = useCatalogData()
  const [searchValue, setSearchValue] = useState('')
  const [activePill, setActivePill] = useState<CategoryPillFilter>('all')
  const [onlyOffers, setOnlyOffers] = useState(false)
  const [onlyFeatured, setOnlyFeatured] = useState(false)

  const filteredPool = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchValue)
    let pool = products

    if (activePill === 'otc') {
      pool = pool.filter((product) => !product.requiresPrescription)
    } else if (activePill === 'rx') {
      pool = pool.filter((product) => product.requiresPrescription)
    }

    if (onlyFeatured) {
      const explicitFeatured = pool.filter((product) => product.featured)
      const featuredPool =
        explicitFeatured.length > 0
          ? explicitFeatured
          : pool.filter((product) => product.price > 0)
      if (featuredPool.length > 0) {
        pool = featuredPool
      }
    }

    if (onlyOffers) {
      const discountedPool = pool.filter(
        (product) =>
          product.specialOffer === true ||
          (product.specialOffer !== false &&
            Boolean(product.originalPrice && product.originalPrice > product.price)),
      )
      if (discountedPool.length > 0) {
        pool = discountedPool
      }
    }

    if (normalizedQuery) {
      pool = pool.filter((product) => {
        const haystack = normalizeSearchText(
          [
            product.name,
            product.brand ?? '',
            product.laboratory,
            product.shortDescription,
            product.description,
            product.code ?? '',
          ].join(' '),
        )
        return haystack.includes(normalizedQuery)
      })
    }

    return pool
  }, [products, activePill, onlyOffers, onlyFeatured, searchValue])

  const liveCounts = useMemo(
    () => countProductsByUnifiedCategory(filteredPool),
    [filteredPool],
  )

  const visibleCategories = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchValue)
    let list = [...UNIFIED_CATEGORIES]

    if (activePill === 'medicamentos') {
      list = list.filter((category) => category.group === 'medicamentos')
    } else if (activePill === 'bienestar') {
      list = list.filter((category) => category.group === 'bienestar')
    }

    if (normalizedQuery) {
      const matchingProductCategories = new Set<UnifiedCategoryId>(
        filteredPool.map((product) => resolveUnifiedCategoryId(product)),
      )
      const matched = list.filter((category) => {
        const metaMatch = normalizeSearchText(
          `${category.name} ${category.subtitle}`,
        ).includes(normalizedQuery)
        return metaMatch || matchingProductCategories.has(category.id)
      })
      if (matched.length > 0) {
        list = matched
      } else {
        list = []
      }
    }

    if (activePill === 'rx' && products.length > 0) {
      const withRx = list.filter((category) => liveCounts[category.id] > 0)
      list = withRx.length > 0 ? withRx : list.filter((c) => c.id === 'medicamentos')
    }

    return list
  }, [activePill, searchValue, filteredPool, liveCounts, products.length])

  const hasNoRxFlagged =
    activePill === 'rx' && !isLoading && products.length > 0 && filteredPool.length === 0

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (searchValue.trim()) params.set('q', searchValue.trim())
    if (activePill === 'otc') params.set('receta', 'otc')
    if (activePill === 'rx') params.set('receta', 'rx')
    if (activePill === 'medicamentos') params.set('categoria', 'medicamentos')
    if (onlyOffers) params.set('filtro', 'ofertas')
    if (onlyFeatured) params.set('destacados', '1')
    const queryString = params.toString()
    navigate(queryString ? `/catalogo?${queryString}` : '/catalogo')
  }

  return (
    <div className="categories-page">
      <div className="container">
        <nav className="page-breadcrumb" aria-label="Ruta de navegación">
          <Link to="/" className="page-breadcrumb__link">
            Inicio
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="page-breadcrumb__current" aria-current="page">
            Categorías
          </span>
        </nav>

        <header className="categories-header">
          <h1 className="categories-header__title">Categorías de Productos</h1>
          <p className="categories-header__subtitle">
            Explora nuestro catálogo por especialidades y categorías para
            encontrar los medicamentos y productos que necesitas
          </p>

          <form
            className="categories-search"
            role="search"
            onSubmit={handleSearchSubmit}
            aria-label="Buscar en todas las categorías"
          >
            <Search
              className="categories-search__icon"
              size={18}
              aria-hidden="true"
            />
            <input
              id="categories-search-input"
              type="search"
              className="categories-search__input"
              placeholder="Buscar en todas las categorías, síntomas o laboratorios..."
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              aria-label="Buscar en todas las categorías, síntomas o laboratorios"
            />
            <button
              type="submit"
              id="categories-search-btn"
              className="btn btn-primary categories-search__btn"
            >
              <Search size={16} aria-hidden="true" />
              Buscar
            </button>
          </form>

          <div className="categories-toolbar">
            <div
              className="categories-pills"
              role="group"
              aria-label="Filtrar categorías por tipo"
            >
              {PILL_FILTERS.map((pill) => {
                const isActive = activePill === pill.id
                return (
                  <button
                    key={pill.id}
                    type="button"
                    id={`categories-pill-${pill.id}`}
                    className={`cat-pill ${isActive ? 'cat-pill--active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => setActivePill(pill.id)}
                  >
                    {pill.label}
                  </button>
                )
              })}
            </div>

            <span className="categories-toolbar__divider" aria-hidden="true" />

            <div className="categories-switches">
              <button
                type="button"
                role="switch"
                id="categories-toggle-offers"
                aria-checked={onlyOffers}
                className={`cat-switch ${onlyOffers ? 'cat-switch--active' : ''}`}
                onClick={() => setOnlyOffers((prev) => !prev)}
              >
                <Tag
                  size={15}
                  className="cat-switch__icon"
                  aria-hidden="true"
                />
                <span className="cat-switch__label">Ofertas Especiales</span>
                <span className="cat-switch__track" aria-hidden="true">
                  <span className="cat-switch__thumb" />
                </span>
              </button>

              <button
                type="button"
                role="switch"
                id="categories-toggle-featured"
                aria-checked={onlyFeatured}
                className={`cat-switch ${onlyFeatured ? 'cat-switch--active' : ''}`}
                onClick={() => setOnlyFeatured((prev) => !prev)}
              >
                <Star
                  size={15}
                  className="cat-switch__icon"
                  aria-hidden="true"
                />
                <span className="cat-switch__label">Destacados en Portada</span>
                <span className="cat-switch__track" aria-hidden="true">
                  <span className="cat-switch__thumb" />
                </span>
              </button>
            </div>
          </div>
        </header>

        {hasNoRxFlagged && (
          <p className="categories-note" role="status">
            Actualmente los productos sujetos a receta se confirman directamente
            con nuestro farmacéutico. Te mostramos la categoría Medicamentos para
            explorar o consultar.
          </p>
        )}

        {visibleCategories.length > 0 ? (
          <div className="categories-grid">
            {visibleCategories.map((category, index) => {
              const count = liveCounts[category.id]
              const countLabel = isLoading
                ? 'Cargando…'
                : `${count.toLocaleString('es-BO')} ${
                    count === 1 ? 'producto' : 'productos'
                  }`

              return (
                <Link
                  key={category.id}
                  to={buildCatalogLink(
                    category.id,
                    activePill,
                    onlyOffers,
                    onlyFeatured,
                    searchValue,
                  )}
                  id={`category-card-${category.id}`}
                  className="cat-card"
                >
                  <div className="cat-card__banner">
                    <img
                      src={category.bannerImage}
                      alt=""
                      width={800}
                      height={320}
                      loading={index < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                      draggable={false}
                      className="cat-card__banner-img"
                    />
                    <span className="cat-card__oval">
                      <CategoryIllustration
                        id={category.id}
                        size={96}
                        eager={index < 3}
                      />
                    </span>
                  </div>

                  <div className="cat-card__content">
                    <div className="cat-card__body">
                      <h2 className="cat-card__title">{category.name}</h2>
                      <p className="cat-card__subtitle">{category.subtitle}</p>
                    </div>

                    <div className="cat-card__footer">
                      <span className="cat-card__count">{countLabel}</span>
                      <span className="cat-card__cta">
                        {category.ctaLabel}
                        <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <WasiEmptyState
            searchTerm={searchValue.trim() || undefined}
            title={
              searchValue.trim()
                ? `No encontramos resultados para "${searchValue.trim()}"`
                : 'No encontramos categorías con esos filtros'
            }
            secondaryLabel={
              searchValue.trim() ? 'Limpiar búsqueda' : 'Ver catálogo completo'
            }
            onSecondaryClick={() => {
              setSearchValue('')
              setActivePill('all')
              setOnlyOffers(false)
              setOnlyFeatured(false)
            }}
            variant="card"
          />
        )}
      </div>
    </div>
  )
}
