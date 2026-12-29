import { useEffect, useState } from 'react'
import { Clock, Globe, Mail, MapPin, MessageCircle, Share2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandLogo } from '@/components/common/BrandLogo'
import { APP_CONFIG, STORE_HOURS } from '@/config/app.config'
import { usePrescriptionModal } from '@/hooks/usePrescriptionModal'
import { getCategories } from '@/services/product.service'
import type { CategoryInfo } from '@/types'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './Footer.css'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const [categories, setCategories] = useState<CategoryInfo[]>([])
  const { openModal } = usePrescriptionModal()
  const whatsappUrl = buildGeneralInquiryUrl()

  useEffect(() => {
    let active = true
    getCategories()
      .then((list) => {
        if (active) setCategories(list)
      })
      .catch(() => {
        if (active) setCategories([])
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand-col">
          <Link to="/" aria-label="Pharma-Wasi — Volver al inicio">
            <BrandLogo size="md" showSlogan />
          </Link>
          <p className="footer__description">
            Tu farmacia de confianza en Cochabamba. Preparamos tus pedidos y
            cotizamos recetas médicas con asesoramiento profesional por WhatsApp.
          </p>
          <div className="footer__socials" aria-label="Redes sociales de Pharma-Wasi">
            <a
              href={APP_CONFIG.social.facebook.url}
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social-link"
              aria-label={`Facebook de ${APP_CONFIG.social.facebook.label}`}
            >
              <Globe size={16} aria-hidden="true" />
              <span>Facebook · {APP_CONFIG.social.facebook.label}</span>
            </a>
            <a
              href={APP_CONFIG.social.tiktok.url}
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social-link"
              aria-label={`TikTok de ${APP_CONFIG.social.tiktok.label}`}
            >
              <Share2 size={16} aria-hidden="true" />
              <span>TikTok · {APP_CONFIG.social.tiktok.label}</span>
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social-link footer__social-link--wa"
              aria-label="WhatsApp de Pharma-Wasi"
            >
              <MessageCircle size={16} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="footer__col">
          <h2 className="footer__heading">Enlaces Rápidos</h2>
          <ul className="footer__list">
            <li>
              <Link to="/" className="footer__link">
                Inicio
              </Link>
            </li>
            <li>
              <Link to="/catalogo" className="footer__link">
                Catálogo completo
              </Link>
            </li>
            <li>
              <Link to="/catalogo?filtro=ofertas" className="footer__link">
                Ofertas del Mes
              </Link>
            </li>
            <li>
              <button
                type="button"
                className="footer__link"
                onClick={openModal}
              >
                Subir Receta Médica
              </button>
            </li>
            <li>
              <Link to="/nosotros" className="footer__link">
                Sobre Nosotros
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer__col">
          <h2 className="footer__heading">Categorías</h2>
          <ul className="footer__list">
            {categories.length > 0 ? (
              categories.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/catalogo?categoria=${category.id}`}
                    className="footer__link"
                  >
                    {category.name}
                  </Link>
                </li>
              ))
            ) : (
              <li>
                <Link to="/catalogo" className="footer__link">
                  Ver catálogo completo
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div className="footer__col">
          <h2 className="footer__heading">Ubicación y Horarios</h2>
          <ul className="footer__contact-list">
            <li className="footer__contact-item">
              <MapPin size={16} aria-hidden="true" />
              <span>{APP_CONFIG.contact.address}</span>
            </li>
            <li className="footer__contact-item">
              <Clock size={16} aria-hidden="true" />
              <span>{STORE_HOURS}</span>
            </li>
            <li className="footer__contact-item">
              <MessageCircle size={16} aria-hidden="true" />
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__link"
              >
                {APP_CONFIG.whatsappDisplay}
              </a>
            </li>
            <li className="footer__contact-item">
              <Mail size={16} aria-hidden="true" />
              <a
                href={`mailto:${APP_CONFIG.contact.email}`}
                className="footer__link"
              >
                {APP_CONFIG.contact.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p className="footer__notice">
            Los medicamentos sujetos a prescripción requieren receta médica
            vigente para su dispensación. Ante cualquier duda, consulte con su
            médico o farmacéutico.
          </p>
          <p className="footer__copyright">
            © {CURRENT_YEAR} {APP_CONFIG.name} · Cochabamba, Bolivia
          </p>
        </div>
      </div>
    </footer>
  )
}
