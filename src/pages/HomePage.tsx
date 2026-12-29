import { useMemo, useState } from 'react'
import { ArrowRight, MessageCircle, RefreshCw, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductCard } from '@/components/catalog/ProductCard'
import { HeroSection } from '@/components/hero/HeroSection'
import { CategoryShowcase } from '@/components/home/CategoryShowcase'
import type { ShowcasePill } from '@/components/home/CategoryShowcase'
import { QuickActions } from '@/components/home/QuickActions'
import { APP_CONFIG } from '@/config/app.config'
import { useCatalogData } from '@/hooks/useCatalogData'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useProductCatalog } from '@/hooks/useProductCatalog'
import type { ProductCategoryId, ProductFilterState } from '@/types'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './HomePage.css'

export default function HomePage() {
  useDocumentMeta({
    title: `${APP_CONFIG.name} | Tu farmacia en casa en Cochabamba`,
    description:
      'Farmacia Pharma-Wasi en Cochabamba, Bolivia. La salud de tu hogar es nuestra prioridad. Pide medicamentos, vitaminas, cuidado personal y cotiza tu receta médica por WhatsApp.',
  })

  const { products, categories, isLoading, reload } = useCatalogData()

  const [filters, setFilters] = useState<ProductFilterState>({
    query: '',
    category: 'all',
    brand: 'all',
    subcategory: 'all',
    prescription: 'all',
    sort: 'featured',
    onlyOffers: false,
  })

  const { filteredProducts, hasActiveFilters } = useProductCatalog(
    products,
    filters,
    categories,
  )

  function scrollToProducts() {
    window.setTimeout(() => {
      document
        .getElementById('productos-destacados')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 40)
  }

  function handleHeroSearch(query: string) {
    setFilters({
      query,
      category: 'all',
      brand: 'all',
      subcategory: 'all',
      prescription: 'all',
      sort: 'featured',
      onlyOffers: false,
    })
    scrollToProducts()
  }

  function handleSelectPill(pill: ShowcasePill) {
    if (pill === 'ofertas') {
      setFilters({
        query: '',
        category: 'all',
        brand: 'all',
        subcategory: 'all',
        prescription: 'all',
        sort: 'featured',
        onlyOffers: true,
      })
    } else {
      setFilters({
        query: '',
        category: pill,
        brand: 'all',
        subcategory: 'all',
        prescription: 'all',
        sort: 'featured',
        onlyOffers: false,
      })
    }
    scrollToProducts()
  }

  function handleSelectCategory(categoryId: ProductCategoryId) {
    setFilters((prev) => ({
      query: '',
      category: prev.category === categoryId && !prev.onlyOffers ? 'all' : categoryId,
      brand: 'all',
      subcategory: 'all',
      prescription: 'all',
      sort: 'featured',
      onlyOffers: false,
    }))
    scrollToProducts()
  }

  function handleResetFilters() {
    setFilters({
      query: '',
      category: 'all',
      brand: 'all',
      subcategory: 'all',
      prescription: 'all',
      sort: 'featured',
      onlyOffers: false,
    })
  }

  const activeCategoryName = useMemo(() => {
    if (filters.onlyOffers) return 'Ofertas del Mes'
    if (filters.query.trim()) return `Resultados para «${filters.query.trim()}»`
    if (filters.category !== 'all') {
      return categories.find((cat) => cat.id === filters.category)?.name ?? 'Productos'
    }
    return 'Productos Destacados'
  }, [filters, categories])

  const whatsappUrl = buildGeneralInquiryUrl('disponibilidad y precios')

  return (
    <>
      <HeroSection
        onSearch={handleHeroSearch}
        onQuickFilter={handleHeroSearch}
      />

      <QuickActions onDeliveryClick={scrollToProducts} />

      <CategoryShowcase
        categories={categories}
        selectedCategory={filters.category}
        onlyOffers={Boolean(filters.onlyOffers)}
        isLoading={isLoading}
        onSelectPill={handleSelectPill}
        onSelectCategory={handleSelectCategory}
      />

      <section
        id="productos-destacados"
        className="home-products"
        aria-labelledby="featured-heading"
      >
        <div className="container">
          <div className="home-products__header">
            <div className="home-products__heading-group">
              <h2 id="featured-heading" className="home-products__title">
                {activeCategoryName}
              </h2>
              {!isLoading && (
                <span className="home-products__count" aria-live="polite">
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'producto' : 'productos'}
                </span>
              )}
            </div>

            <div className="home-products__actions">
              {hasActiveFilters && (
                <button
                  type="button"
                  id="home-reset-filter-btn"
                  className="btn btn-ghost btn-sm"
                  onClick={handleResetFilters}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  Limpiar filtro
                </button>
              )}
              <Link to="/catalogo" className="home-products__all-link">
                Ver catálogo completo
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {isLoading ? (
            <div className="home-products__loading" role="status" aria-live="polite">
              Cargando catálogo en línea de Pharma-Wasi…
            </div>
          ) : products.length === 0 ? (
            <div className="home-products__empty" role="status">
              <p className="home-products__empty-title">
                Catálogo temporalmente no disponible
              </p>
              <p className="home-products__empty-text">
                No pudimos obtener los productos desde nuestro punto de venta en
                este momento. Puedes reintentar o consultar directamente con un
                farmacéutico por WhatsApp.
              </p>
              <div className="home-products__empty-actions">
                <button
                  type="button"
                  id="home-retry-catalog-btn"
                  className="btn btn-primary btn-sm"
                  onClick={reload}
                >
                  <RefreshCw size={14} aria-hidden="true" />
                  Reintentar
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp btn-sm"
                >
                  <MessageCircle size={14} aria-hidden="true" />
                  Consultar por WhatsApp
                </a>
              </div>
            </div>
          ) : filteredProducts.length > 0 ? (
            <>
              <div className="home-products__grid">
                {filteredProducts
                  .slice(0, hasActiveFilters ? 24 : 12)
                  .map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
              </div>
              {filteredProducts.length > (hasActiveFilters ? 24 : 12) && (
                <div className="home-products__footer">
                  <Link
                    to={
                      filters.query.trim()
                        ? `/catalogo?q=${encodeURIComponent(filters.query.trim())}`
                        : filters.onlyOffers
                          ? '/catalogo?filtro=ofertas'
                          : filters.category !== 'all'
                            ? `/catalogo?categoria=${encodeURIComponent(filters.category)}`
                            : '/catalogo'
                    }
                    className="btn btn-secondary"
                  >
                    Ver todos los {filteredProducts.length} productos en el catálogo
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              )}
            </>
          ) : (
            <div className="home-products__empty" role="status">
              <p className="home-products__empty-title">
                No encontramos productos para esa búsqueda.
              </p>
              <p className="home-products__empty-text">
                Intenta con otro término o limpia el filtro para ver todos los
                productos disponibles.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleResetFilters}
              >
                Ver todos los productos
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
