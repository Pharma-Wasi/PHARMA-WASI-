import { ArrowRight, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductCard } from '@/components/catalog/ProductCard'
import { WhatsAppIcon3D } from '@/components/common/WhatsAppIcon3D'
import { HeroSection } from '@/components/hero/HeroSection'
import { FeaturedCategories } from '@/components/home/FeaturedCategories'
import { InstantOrderCard } from '@/components/home/InstantOrderCard'
import { APP_CONFIG } from '@/config/app.config'
import { useCatalogData } from '@/hooks/useCatalogData'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useProductCatalog } from '@/hooks/useProductCatalog'
import type { ProductFilterState } from '@/types'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './HomePage.css'

const FEATURED_FILTER: ProductFilterState = {
  query: '',
  category: 'all',
  brand: 'all',
  subcategory: 'all',
  prescription: 'all',
  sort: 'featured',
  onlyOffers: false,
}

export default function HomePage() {
  useDocumentMeta({
    title: `${APP_CONFIG.name} | Tu farmacia en casa en Sacaba y Cochabamba`,
    description:
      'Farmacia Pharma-Wasi en Sacaba y Cochabamba, Bolivia. La salud de tu hogar es nuestra prioridad. Pide medicamentos, cuidado personal y cotiza tu receta médica por WhatsApp.',
  })

  const { products, categories, isLoading, reload } = useCatalogData()
  const { filteredProducts } = useProductCatalog(
    products,
    FEATURED_FILTER,
    categories,
  )

  const featuredProducts = filteredProducts.slice(0, 4)
  const whatsappUrl = buildGeneralInquiryUrl('disponibilidad y precios')

  return (
    <>
      <HeroSection />

      <FeaturedCategories />

      <section
        id="productos-destacados"
        className="home-middle"
        aria-label="Pedidos rápidos y productos destacados"
      >
        <div className="container home-middle__grid">
          <div className="home-middle__left">
            <InstantOrderCard />
          </div>

          <div className="home-middle__right">
            <div className="home-featured__header">
              <h2 id="featured-heading" className="home-featured__title">
                Productos Destacados
              </h2>
              <Link to="/catalogo" className="home-featured__all-link">
                Ver catálogo
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {isLoading ? (
              <div
                className="home-featured__grid"
                role="status"
                aria-live="polite"
                aria-label="Cargando productos destacados"
              >
                {[0, 1, 2, 3].map((slot) => (
                  <div key={slot} className="home-featured__skeleton" />
                ))}
              </div>
            ) : featuredProducts.length > 0 ? (
              <div className="home-featured__grid">
                {featuredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    variant="compact"
                  />
                ))}
              </div>
            ) : (
              <div className="home-featured__empty" role="status">
                <p className="home-featured__empty-title">
                  Catálogo temporalmente no disponible
                </p>
                <p className="home-featured__empty-text">
                  Puedes reintentar o consultar directamente con un farmacéutico
                  por WhatsApp.
                </p>
                <div className="home-featured__empty-actions">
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
                    <WhatsAppIcon3D size={18} />
                    WhatsApp
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
