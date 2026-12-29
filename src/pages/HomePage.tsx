import { useMemo, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Button } from '@/components/ui/Button';
import { HeroSection } from '@/components/home/HeroSection';
import { CategoryShowcase } from '@/components/home/CategoryShowcase';
import { QuickActions } from '@/components/home/QuickActions';
import { APP_CONFIG } from '@/config/app.config';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { Product } from '@/types/product';
import { getAllProducts, getCategories } from '@/hooks/useProductCatalog';

export default function HomePage() {

  const [categories, setCategories] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    async function fetchInitialData() {
      const allProducts = await getAllProducts();
      setProducts(allProducts);
      const allCategories = await getCategories();
      setCategories(allCategories);
    }
    fetchInitialData();
  }, []);

  useDocumentMeta({
    title: `${APP_CONFIG.name} | Farmacia & Cuidado Integral`,
    description: 'Tu farmacia de confianza. Medicamentos, cuidado personal y salud para toda la familia.',
    keywords: ['farmacia', 'salud', 'medicamentos', 'cuidado personal', 'Pharma-Wasi'],
  });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <HeroSection />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 space-y-12">
        <QuickActions />
        <CategoryShowcase categories={categories} />

        <section aria-labelledby="featured-products">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 id="featured-products" className="text-2xl font-bold font-heading text-slate-900">
                Productos Destacados
              </h2>
              <p className="text-sm text-slate-500">
                Selección esencial para el cuidado de tu hogar
              </p>
            </div>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
            >
              Ver todo el catálogo
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}


const { filteredProducts, hasActiveFilters } = useProductCatalog(
  products,
  filters,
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
      prescription: 'all',
      sort: 'featured',
      onlyOffers: true,
    })
  } else {
    setFilters({
      query: '',
      category: pill,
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
            <span className="home-products__count" aria-live="polite">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'producto' : 'productos'}
            </span>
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

        {filteredProducts.length > 0 ? (
          <div className="home-products__grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="home-products__empty" role="status">
            <p className="home-products__empty-title">
              No encontramos productos para esa búsqueda.
            </p>
            <p className="home-products__empty-text">
              Intenta con términos como «Paracetamol», «Vitaminas» o «Pañales»,
              o limpia el filtro para ver los 12 productos disponibles.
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
