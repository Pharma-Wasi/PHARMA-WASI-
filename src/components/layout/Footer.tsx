import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandLogo } from '@/components/common/BrandLogo'
import { APP_CONFIG } from '@/config/app.config'
import { getCategories } from '@/services/product.service'
import './Footer.css'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const categories = getCategories()

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand-col">
          <Link to="/" aria-label="Pharma-Wasi — Volver al inicio">
            <BrandLogo inverted showSlogan />
          </Link>
          <p className="footer__description">
            Acercamos medicamentos confiables, suplementos y productos de cuidado
            familiar hasta la puerta de tu casa con respaldo farmacéutico cercano.
          </p>
        </div>

        <div className="footer__col">
          <h2 className="footer__heading">Explorar</h2>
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
              <Link to="/nosotros" className="footer__link">
                Sobre Pharma-Wasi
              </Link>
            </li>
            <li>
              <Link to="/carrito" className="footer__link">
                Mi carrito
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer__col">
          <h2 className="footer__heading">Categorías</h2>
          <ul className="footer__list">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  to={`/catalogo?categoria=${category.id}`}
                  className="footer__link"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h2 className="footer__heading">Atención y contacto</h2>
          <ul className="footer__contact-list">
            <li className="footer__contact-item">
              <MapPin size={16} aria-hidden="true" />
              <span>{APP_CONFIG.contact.address}</span>
            </li>
            <li className="footer__contact-item">
              <Phone size={16} aria-hidden="true" />
              <span>{APP_CONFIG.contact.phone}</span>
            </li>
            <li className="footer__contact-item">
              <Mail size={16} aria-hidden="true" />
              <a href={`mailto:${APP_CONFIG.contact.email}`} className="footer__link">
                {APP_CONFIG.contact.email}
              </a>
            </li>
            <li className="footer__contact-item">
              <Clock size={16} aria-hidden="true" />
              <span>{APP_CONFIG.contact.hours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p className="footer__notice">
            Información de referencia en entorno de demostración. Los medicamentos
            sujetos a receta médica requieren prescripción vigente para su
            dispensación. Ante cualquier duda, consulte con su médico o farmacéutico.
          </p>
          <p className="footer__copyright">
            © {CURRENT_YEAR} {APP_CONFIG.name} · {APP_CONFIG.slogan}
          </p>
        </div>
      </div>
    </footer>
  )
}
