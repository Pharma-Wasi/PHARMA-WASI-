import { ArrowRight, HeartHandshake, ShieldCheck, ThermometerSnowflake } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductCard } from '@/components/catalog/ProductCard'
import { HeroSection } from '@/components/hero/HeroSection'
import { APP_CONFIG } from '@/config/app.config'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { getCategories, getFeaturedProducts } from '@/services/product.service'
import './HomePage.css'

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Dispensación responsable',
    description:
      'Verificamos cada receta médica antes de preparar pedidos sujetos a prescripción, cuidando la seguridad de toda tu familia.',
  },
  {
    icon: ThermometerSnowflake,
    title: 'Almacenamiento controlado',
    description:
      'Conservamos cada medicamento y suplemento bajo condiciones estrictas de temperatura, humedad y trazabilidad de lote.',
  },
  {
    icon: HeartHandshake,
    title: 'Cercanía de hogar',
    description:
      'Unimos la precisión clínica con el trato cálido de una farmacia de barrio para resolver tus consultas sin complicaciones.',
  },
] as const

export default function HomePage() {
  useDocumentMeta({
    title: `${APP_CONFIG.name} | ${APP_CONFIG.slogan}`,
    description:
      'Pharma-Wasi: medicamentos, vitaminas, dermocosmética y botiquín del hogar con entrega confiable. La salud de tu hogar es nuestra prioridad.',
  })

  const categories = getCategories()
  const featuredProducts = getFeaturedProducts(4)

  return (
    <>
      <HeroSection />

      <section className="section" aria-labelledby="categories-heading">
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <span className="section-eyebrow">Explora por necesidad</span>
              <h2 id="categories-heading" className="section-title">
                Categorías pensadas para tu hogar
              </h2>
              <p className="section-subtitle">
                Encuentra rápidamente el cuidado adecuado para cada etapa y
                necesidad familiar.
              </p>
            </div>
            <Link to="/catalogo" className="btn btn-secondary">
              Ver todo el catálogo
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="home-categories">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/catalogo?categoria=${category.id}`}
                id={`home-category-${category.id}`}
                className="category-card"
              >
                <div className="category-card__media">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="category-card__image"
                    loading="lazy"
                    width={600}
                    height={450}
                  />
                </div>
                <div className="category-card__body">
                  <h3 className="category-card__title">{category.name}</h3>
                  <p className="category-card__desc">{category.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section
        className="section section--subtle"
        aria-labelledby="featured-heading"
      >
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <span className="section-eyebrow">Selección recomendada</span>
              <h2 id="featured-heading" className="section-title">
                Destacados para tu botiquín
              </h2>
              <p className="section-subtitle">
                Los esenciales más solicitados por los hogares que confían en{' '}
                {APP_CONFIG.name}.
              </p>
            </div>
            <Link to="/catalogo" className="btn btn-primary">
              Ver los 12 productos
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="home-featured-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="pillars-heading">
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <span className="section-eyebrow">Nuestro compromiso</span>
              <h2 id="pillars-heading" className="section-title">
                Cuidado farmacéutico con calidez de hogar
              </h2>
            </div>
          </div>

          <div className="home-pillars">
            {PILLARS.map(({ icon: Icon, title, description }) => (
              <article key={title} className="pillar-card">
                <span className="pillar-card__icon" aria-hidden="true">
                  <Icon size={22} />
                </span>
                <h3 className="pillar-card__title">{title}</h3>
                <p className="pillar-card__desc">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
