import type { SyntheticEvent } from 'react'
import { useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ProductCard } from '@/components/catalog/ProductCard'
import { PageLoader } from '@/components/common/PageLoader'
import { UiIcon3D } from '@/components/common/UiIcon3D'
import { WasiEmptyState } from '@/components/common/WasiEmptyState'
import { WhatsAppIcon3D } from '@/components/common/WhatsAppIcon3D'
import { useCart } from '@/hooks/useCart'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import {
  getCategoryById,
  getProductBySlug,
  getRelatedProducts,
} from '@/services/product.service'
import type { CategoryInfo, Product } from '@/types'
import { formatCurrency, getDiscountPercentage } from '@/utils/format'
import { getProductStockInfo } from '@/utils/stock'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './ProductDetailPage.css'

const FALLBACK_IMAGE = '/images/cat-medicamentos.jpg'

function handleImageError(event: SyntheticEvent<HTMLImageElement>): void {
  const img = event.currentTarget
  if (img.dataset.fallbackApplied === 'true') return
  img.dataset.fallbackApplied = 'true'
  img.src = FALLBACK_IMAGE
}

export default function ProductDetailPage() {
  const { slug = '' } = useParams()
  const [product, setProduct] = useState<Product | undefined>(undefined)
  const [category, setCategory] = useState<CategoryInfo | undefined>(undefined)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const { addItem, openDrawer, getItemQuantity } = useCart()
  const [selectedQty, setSelectedQty] = useState(1)
  const [justAdded, setJustAdded] = useState(false)

  useEffect(() => {
    let active = true

    async function loadDetail() {
      const found = await getProductBySlug(slug)
      if (!active) return

      if (!found) {
        setProduct(undefined)
        setCategory(undefined)
        setRelatedProducts([])
        setIsLoading(false)
        return
      }

      const [foundCategory, related] = await Promise.all([
        getCategoryById(found.category),
        getRelatedProducts(found, 4),
      ])

      if (!active) return
      setProduct(found)
      setCategory(foundCategory)
      setRelatedProducts(related)
      setSelectedQty(1)
      setIsLoading(false)
    }

    void loadDetail()
    return () => {
      active = false
    }
  }, [slug])

  useDocumentMeta({
    title: product
      ? product.name
      : isLoading
        ? 'Cargando producto'
        : 'Producto no disponible',
    description: product?.shortDescription || product?.description,
  })

  if (isLoading) {
    return <PageLoader />
  }

  if (!product) {
    const cleanSlugLabel = slug
      .trim()
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
    return (
      <section className="container">
        <WasiEmptyState
          headingAs="h1"
          variant="page"
          badge="Producto no disponible"
          title="No encontramos este producto"
          whatsappTopic={
            cleanSlugLabel
              ? `intenté ver "${cleanSlugLabel}" en su tienda web y aparece como no disponible. ¿Me pueden confirmar si tienen stock o alguna alternativa?`
              : undefined
          }
          secondaryLabel="Ver catálogo completo"
          secondaryTo="/catalogo"
        />
      </section>
    )
  }

  const quantityInCart = getItemQuantity(product.id)
  const stockInfo = getProductStockInfo(product)
  const isOutOfStock = stockInfo.isOutOfStock
  const remainingStock = stockInfo.tracksInventory
    ? Math.max(0, stockInfo.count - quantityInCart)
    : 99
  const hasPrice = Number.isFinite(product.price) && product.price > 0
  const discountPercent = getDiscountPercentage(
    product.price,
    product.originalPrice,
  )
  const displayCode = product.code ?? product.barcode
  const inquiryLabel = displayCode
    ? `${product.name} (Código: ${displayCode})`
    : product.name
  const consultWhatsappUrl = buildGeneralInquiryUrl(
    `precio y disponibilidad de ${inquiryLabel}`,
  )

  function handleAddToCart() {
    if (!product || !hasPrice || isOutOfStock || remainingStock <= 0) return
    const qtyToAdd = Math.min(selectedQty, remainingStock)
    addItem(product, qtyToAdd)
    setSelectedQty(1)
    setJustAdded(true)
    openDrawer()
    window.setTimeout(() => setJustAdded(false), 2200)
  }

  return (
    <div className="detail-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Ruta de navegación">
          <Link to="/" className="breadcrumb__link">
            Inicio
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/catalogo" className="breadcrumb__link">
            Catálogo
          </Link>
          {category && (
            <>
              <span aria-hidden="true">/</span>
              <Link
                to={`/catalogo?categoria=${category.id}`}
                className="breadcrumb__link"
              >
                {category.shortName}
              </Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="breadcrumb__current" aria-current="page">
            {product.name}
          </span>
        </nav>

        <div className="detail-grid">
          <div className="detail-media">
            <img
              src={product.image}
              alt={product.name}
              className="detail-media__image"
              width={800}
              height={600}
              onError={handleImageError}
            />
          </div>

          <div className="detail-info">
            <div className="detail-info__badges">
              <span
                className={`badge ${
                  product.requiresPrescription ? 'badge-rx' : 'badge-otc'
                }`}
              >
                {product.requiresPrescription ? (
                  <>
                    <UiIcon3D name="receta" size={16} variant="badge" />
                    Con receta médica
                  </>
                ) : (
                  'Venta libre'
                )}
              </span>
              {category && (
                <span className="badge badge-neutral">{category.shortName}</span>
              )}
              {product.brand && (
                <span className="badge badge-neutral">{product.brand}</span>
              )}
              {product.subcategory && (
                <span className="badge badge-neutral">
                  {product.subcategory}
                </span>
              )}
              {discountPercent !== null && (
                <span className="badge badge-discount">-{discountPercent}%</span>
              )}
              {isOutOfStock && <span className="badge badge-out">Agotado</span>}
            </div>

            <h1 className="detail-info__title">{product.name}</h1>
            {product.shortDescription && (
              <p className="detail-info__subtitle">{product.shortDescription}</p>
            )}

            <div className="detail-info__meta-row">
              {product.reviewCount > 0 && (
                <>
                  <span className="detail-info__rating">
                    <Star size={15} fill="currentColor" aria-hidden="true" />
                    <strong>{product.rating.toFixed(1)}</strong>
                    <span>({product.reviewCount} valoraciones)</span>
                  </span>
                  <span className="detail-info__divider" aria-hidden="true">
                    ·
                  </span>
                </>
              )}
              <span className="detail-info__lab">
                {product.brand ?? product.laboratory}
              </span>
            </div>

            <div className="detail-price-box">
              <div className="detail-price-box__amounts">
                {hasPrice ? (
                  <>
                    <span className="detail-price-box__price">
                      {formatCurrency(product.price)}
                    </span>
                    {product.originalPrice && (
                      <span className="detail-price-box__original">
                        {formatCurrency(product.originalPrice)}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="detail-price-box__price detail-price-box__price--consult">
                    Consultar precio
                  </span>
                )}
              </div>
              <span
                className={`detail-price-box__stock detail-price-box__stock--${stockInfo.status}`}
              >
                {stockInfo.detailLabel}
              </span>
            </div>

            {product.requiresPrescription && (
              <div className="detail-rx-alert" role="note">
                <AlertCircle size={18} aria-hidden="true" />
                <p>
                  <strong>Producto sujeto a prescripción:</strong> Puedes
                  reservarlo en tu carrito; nuestro farmacéutico verificará la
                  receta médica vigente antes de coordinar la entrega.
                </p>
              </div>
            )}

            <div className="detail-purchase">
              {isOutOfStock ? (
                <button
                  type="button"
                  id="detail-add-to-cart-btn"
                  className="btn btn-lg detail-purchase__cta detail-purchase__cta--out"
                  disabled
                >
                  Agotado
                </button>
              ) : hasPrice ? (
                <>
                  <div className="detail-qty">
                    <button
                      type="button"
                      id="detail-qty-dec"
                      className="detail-qty__btn"
                      disabled={selectedQty <= 1}
                      onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
                      aria-label="Reducir cantidad"
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <span className="detail-qty__value" aria-live="polite">
                      {selectedQty}
                    </span>
                    <button
                      type="button"
                      id="detail-qty-inc"
                      className="detail-qty__btn"
                      disabled={selectedQty >= Math.max(1, remainingStock)}
                      onClick={() =>
                        setSelectedQty((q) =>
                          Math.min(Math.max(1, remainingStock), q + 1),
                        )
                      }
                      aria-label="Aumentar cantidad"
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    id="detail-add-to-cart-btn"
                    className="btn btn-primary btn-lg detail-purchase__cta"
                    disabled={remainingStock <= 0}
                    onClick={handleAddToCart}
                  >
                    {justAdded ? (
                      <>
                        <CheckCircle2 size={18} aria-hidden="true" />
                        Agregado al carrito
                      </>
                    ) : remainingStock <= 0 ? (
                      'Stock máximo en carrito'
                    ) : (
                      <>
                        <ShoppingBag size={18} aria-hidden="true" />
                        Agregar al carrito
                      </>
                    )}
                  </button>
                </>
              ) : (
                <a
                  href={consultWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="detail-consult-whatsapp-btn"
                  className="btn btn-whatsapp btn-lg detail-purchase__cta"
                >
                  <WhatsAppIcon3D size={24} />
                  Consultar precio por WhatsApp
                </a>
              )}
            </div>

            {hasPrice && !isOutOfStock && quantityInCart > 0 && (
              <p className="detail-in-cart-hint">
                Ya tienes <strong>{quantityInCart}</strong>{' '}
                {quantityInCart === 1 ? 'unidad' : 'unidades'} en tu carrito.
              </p>
            )}

            <dl className="detail-specs">
              <div className="detail-specs__item">
                <dt>Principio activo</dt>
                <dd>{product.activeIngredient}</dd>
              </div>
              <div className="detail-specs__item">
                <dt>Marca / Laboratorio</dt>
                <dd>{product.brand ?? product.laboratory}</dd>
              </div>
              {displayCode && (
                <div className="detail-specs__item">
                  <dt>Código</dt>
                  <dd>{displayCode}</dd>
                </div>
              )}
              {product.subcategory && (
                <div className="detail-specs__item">
                  <dt>Subcategoría</dt>
                  <dd>{product.subcategory}</dd>
                </div>
              )}
              <div className="detail-specs__item">
                <dt>Presentación</dt>
                <dd>{product.presentation}</dd>
              </div>
              {product.model && (
                <div className="detail-specs__item">
                  <dt>Modelo</dt>
                  <dd>{product.model}</dd>
                </div>
              )}
              {product.expirationDate && (
                <div className="detail-specs__item">
                  <dt>Fecha de vencimiento</dt>
                  <dd>{product.expirationDate}</dd>
                </div>
              )}
              <div className="detail-specs__item">
                <dt>Condición de venta</dt>
                <dd>
                  {product.requiresPrescription
                    ? 'Bajo receta médica'
                    : 'Venta libre'}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="detail-clinical">
          <article className="clinical-card">
            <h2 className="clinical-card__title">Descripción</h2>
            <p className="clinical-card__text">{product.description}</p>
          </article>
          <article className="clinical-card">
            <h2 className="clinical-card__title">Modo de uso referencial</h2>
            <p className="clinical-card__text">{product.usageIndications}</p>
          </article>
          <article className="clinical-card">
            <h2 className="clinical-card__title">Precauciones</h2>
            <p className="clinical-card__text">{product.precautions}</p>
          </article>
        </div>

        {relatedProducts.length > 0 && (
          <section
            className="detail-related"
            aria-labelledby="related-heading"
          >
            <div className="section-header">
              <h2 id="related-heading" className="section-title">
                También puede interesarte
              </h2>
              <Link to="/catalogo" className="btn btn-secondary btn-sm">
                Ver catálogo
              </Link>
            </div>
            <div className="detail-related__grid">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
