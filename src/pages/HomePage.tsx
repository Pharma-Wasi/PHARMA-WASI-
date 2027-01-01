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

      <section
        className="home-community"
        aria-labelledby="home-community-heading"
      >
        <div className="container">
          <div className="home-community__card">
            <img
              src="/images/wasi-sentado.webp"
              alt=""
              aria-hidden="true"
              className="home-community__wasi"
              width={54}
              height={92}
              loading="lazy"
              decoding="async"
            />
            <div className="home-community__copy">
              <span className="home-community__eyebrow">
                Comunidad Pharma-Wasi
              </span>
              <h2 id="home-community-heading" className="home-community__title">
                Síguenos en nuestras redes sociales
              </h2>
              <p className="home-community__text">
                Consejos de salud, novedades y promociones de nuestra farmacia
                en Sacaba y Cochabamba.
              </p>
            </div>

            <div className="home-community__actions">
              <a
                href={APP_CONFIG.social.facebook.url}
                target="_blank"
                rel="noopener noreferrer"
                id="home-social-facebook"
                className="home-social-btn home-social-btn--facebook"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M13.5 22v-8.2h2.75l.42-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.12c-.3-.04-1.3-.12-2.47-.12-2.45 0-4.12 1.49-4.12 4.24v2.36H7.43v3.2h2.77V22h3.3z" />
                </svg>
                Seguir en Facebook
              </a>

              <a
                href={APP_CONFIG.social.tiktok.url}
                target="_blank"
                rel="noopener noreferrer"
                id="home-social-tiktok"
                className="home-social-btn home-social-btn--tiktok"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66 6.34 6.34 0 0 0 9.34 22a6.34 6.34 0 0 0 6.34-6.34V8.81a8.27 8.27 0 0 0 4.83 1.55V6.91a4.85 4.85 0 0 1-.92-.22z" />
                </svg>
                Seguir en TikTok
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
