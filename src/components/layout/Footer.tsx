import { Link } from 'react-router-dom'
import { BrandLogo } from '@/components/common/BrandLogo'
import { APP_CONFIG, COPYRIGHT_TEXT, STORE_HOURS } from '@/config/app.config'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './Footer.css'

export function Footer() {
  const whatsappUrl = buildGeneralInquiryUrl('una consulta o pedido')

  return (
    <footer id="contacto" className="footer">
      <div className="footer__strip">
        <div className="container footer__strip-inner">
          <span>Sobre Pharma-Wasi</span>
          <span className="footer__dot" aria-hidden="true">•</span>
          <span>Tu farmacia de confianza</span>
          <span className="footer__dot" aria-hidden="true">•</span>
          <span>Atención farmacéutica profesional</span>
          <span className="footer__dot" aria-hidden="true">•</span>
          <span>Envíos a domicilio</span>
        </div>
      </div>

      <div className="container footer__main">
        <div className="footer__brand">
          <Link to="/" aria-label="Pharma-Wasi — Volver al inicio">
            <BrandLogo size="sm" />
          </Link>
          <p className="footer__slogan">{APP_CONFIG.slogan}</p>
        </div>

        <div className="footer__center">
          <nav aria-label="Enlaces del pie de página">
            <ul className="footer__links">
              <li>
                <Link to="/" className="footer__link">
                  Inicio
                </Link>
              </li>
              <li className="footer__sep" aria-hidden="true">•</li>
              <li>
                <Link to="/categorias" className="footer__link">
                  Categorías
                </Link>
              </li>
              <li className="footer__sep" aria-hidden="true">•</li>
              <li>
                <Link to="/catalogo" className="footer__link">
                  Productos
                </Link>
              </li>
              <li className="footer__sep" aria-hidden="true">•</li>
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
              <li className="footer__sep" aria-hidden="true">•</li>
              <li>
                <Link to="/nosotros" className="footer__link">
                  Sobre Nosotros
                </Link>
              </li>
              <li className="footer__sep" aria-hidden="true">•</li>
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
          <p className="footer__hours">{STORE_HOURS}</p>
        </div>

        <p className="footer__copyright">{COPYRIGHT_TEXT}</p>
      </div>
    </footer>
  )
}
