import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { ProductCard } from '@/components/catalog/ProductCard';
import { HeroSection } from '@/components/home/HeroSection';
import { CategoryShowcase } from '@/components/home/CategoryShowcase';
import { QuickActions } from '@/components/home/QuickActions';
import { APP_CONFIG } from '@/config/app.config';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useProductCatalog } from '@/hooks/useProductCatalog';
import { getCategories } from '@/services/product.service';

export function HomePage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [filters, setFilters] = useState<any>({
    query: '',
    category: 'all',
    prescription: 'all',
    sort: 'featured',
    onlyOffers: false,
  });

  useEffect(() => {
    async function fetchInitialData() {
      const allCategories = await getCategories();
      setCategories(Array.isArray(allCategories) ? allCategories : []);

      if (APP_CONFIG.apiBaseUrl) {
        try {
          const response = await fetch(`${APP_CONFIG.apiBaseUrl}/api/v1/productos`, {
            headers: {
              Authorization: `Bearer ${APP_CONFIG.apiKey}`,
              'Content-Type': 'application/json',
            },
          });
          if (response.ok) {
            const data = await response.json();
            setProducts(Array.isArray(data) ? data : []);
          }
        } catch (error) {
          console.error('Error al cargar productos:', error);
        }
      }
    }
    fetchInitialData();
  }, []);

  useDocumentMeta({
    title: `${APP_CONFIG.name} | Farmacia & Cuidado Integral`,
    description: 'Tu farmacia de confianza. Medicamentos, cuidado personal y salud para toda la familia.',
  });

  const { filteredProducts, hasActiveFilters } = useProductCatalog(
    products,
    filters,
  );

  function scrollToProducts() {
    window.setTimeout(() => {
      document
        .getElementById('productos-destacados')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  }

  function handleHeroSearch(query: string) {
    setFilters({
      query,
      category: 'all',
      prescription: 'all',
      sort: 'featured',
      onlyOffers: false,
    });
    scrollToProducts();
  }

  function handleSelectPill(pill: any) {
    if (pill === 'ofertas') {
      setFilters({
        query: '',
        category: 'all',
        prescription: 'all',
        sort: 'featured',
        onlyOffers: true,
      });
    } else {
      setFilters({
        query: '',
        category: pill,
        prescription: 'all',
        sort: 'featured',
        onlyOffers: false,
      });
    }
    scrollToProducts();
  }

  function handleSelectCategory(categoryId: any) {
    setFilters((prev: any) => ({
      query: '',
      category: prev.category === categoryId && !prev.onlyOffers ? 'all' : categoryId,
      prescription: 'all',
      sort: 'featured',
      onlyOffers: false,
    }));
    scrollToProducts();
  }

  function handleResetFilters() {
    setFilters({
      query: '',
      category: 'all',
      prescription: 'all',
      sort: 'featured',
      onlyOffers: false,
    });
  }

  const activeCategoryName = useMemo(() => {
    if (filters.onlyOffers) return 'Ofertas del Mes';
    if (filters.query.trim()) return `Resultados para «${filters.query.trim()}»`;
    if (filters.category !== 'all') {
      return categories.find((cat: any) => cat.id === filters.category)?.name ?? 'Productos';
    }
    return 'Productos Destacados';
  }, [filters, categories]);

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
              {filteredProducts.map((product: any) => (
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
                o limpia el filtro para ver los productos disponibles.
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
  );
}

export default HomePage;
