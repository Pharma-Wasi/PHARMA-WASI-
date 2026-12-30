import { Clock, Mail, MapPin, MessageCircle, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandLogo } from '@/components/common/BrandLogo'
import { APP_CONFIG, STORE_HOURS } from '@/config/app.config'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './Footer.css'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const whatsappUrl = buildGeneralInquiryUrl('una consulta o pedido')

  return (
    <footer id="contacto" className="footer">
      <div className="container footer__grid">
        <div className="footer__brand-col">
          <Link to="/" aria-label="Pharma-Wasi — Volver al inicio">
            <BrandLogo size="sm" />
          </Link>
          <p className="footer__tagline">
            Tu salud en casa, simple y sin esperas.
          </p>
        </div>

        <div className="footer__col">
          <h2 className="footer__heading">Enlaces rápidos</h2>
          <nav aria-label="Enlaces rápidos">
            <ul className="footer__links-row">
              <li>
                <Link to="/" className="footer__link">
                  Inicio
                </Link>
              </li>
              <li>
                <Link to="/#categorias" className="footer__link">
                  Categorías
                </Link>
              </li>
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer__link"
                >
                  Pedidos WhatsApp
                </a>
              </li>
              <li>
                <Link to="/nosotros" className="footer__link">
                  Nosotros
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${APP_CONFIG.contact.email}`}
                  className="footer__link"
                >
                  Contacto
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="footer__col">
          <h2 className="footer__heading">Horarios y Turnos:</h2>
          <p className="footer__hours">{STORE_HOURS}</p>
          <div className="footer__meta-links">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer__meta-link"
            >
              <MessageCircle size={13} aria-hidden="true" />
              {APP_CONFIG.whatsappDisplay}
            </a>
            <a
              href={`mailto:${APP_CONFIG.contact.email}`}
              className="footer__meta-link"
            >
              <Mail size={13} aria-hidden="true" />
              {APP_CONFIG.contact.email}
            </a>
          </div>
        </div>

        <div className="footer__highlights" aria-label="Ventajas y ubicación">
          <div className="footer__highlight-item">
            <span className="footer__highlight-icon" aria-hidden="true">
              <Truck size={20} strokeWidth={2} />
            </span>
            <span className="footer__highlight-label">Envíos rápidos</span>
          </div>

          <div className="footer__highlight-item">
            <span className="footer__highlight-icon" aria-hidden="true">
              <Clock size={20} strokeWidth={2} />
            </span>
            <span className="footer__highlight-label">Turnos 24h Mar y Vie</span>
          </div>

          <div className="footer__highlight-item">
            <span className="footer__highlight-icon" aria-hidden="true">
              <MapPin size={20} strokeWidth={2} />
            </span>
            <span className="footer__highlight-label">
              {APP_CONFIG.contact.shortAddress}
            </span>
          </div>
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
            © {CURRENT_YEAR} {APP_CONFIG.name} · Sacaba y Cochabamba, Bolivia
          </p>
        </div>
      </div>
    </footer>
  )
}
