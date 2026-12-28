import {
  ArrowRight,
  Clock,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  ThermometerSnowflake,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { APP_CONFIG } from '@/config/app.config'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import './AboutPage.css'

const STANDARDS = [
  {
    icon: ShieldCheck,
    title: 'Dispensación verificada',
    description:
      'Clasificamos claramente productos de venta libre y medicamentos sujetos a receta para priorizar un uso seguro en cada hogar.',
  },
  {
    icon: ThermometerSnowflake,
    title: 'Cadena de conservación',
    description:
      'Resguardamos la integridad química de cada lote siguiendo prácticas de almacenamiento farmacéutico controlado y fechas visibles.',
  },
  {
    icon: HeartHandshake,
    title: 'Vocación de servicio',
    description:
      '«Wasi» significa hogar en quechua: nacemos para acompañarte con calidez humana, información clara y respuestas oportunas.',
  },
] as const

export default function AboutPage() {
  useDocumentMeta({
    title: 'Nosotros',
    description:
      'Conoce la historia, valores y estándares farmacéuticos de Pharma-Wasi. La salud de tu hogar es nuestra prioridad.',
  })

  return (
    <div className="about-page">
      <header className="about-hero">
        <div className="container about-hero__grid">
          <div className="about-hero__copy">
            <span className="section-eyebrow">Sobre {APP_CONFIG.name}</span>
            <h1 className="about-hero__title">{APP_CONFIG.slogan}</h1>
            <p className="about-hero__text">
              En <strong>{APP_CONFIG.name}</strong> combinamos rigor
              farmacéutico con la cercanía del cuidado familiar. Diseñamos esta
              experiencia digital para que acceder a información clara,
              productos confiables y orientación oportuna sea simple y
              tranquilo desde tu casa.
            </p>
            <div className="about-hero__actions">
              <Link to="/catalogo" className="btn btn-primary btn-lg">
                Explorar catálogo
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <figure className="about-hero__figure">
            <img
              src="/images/hero-pharmacy.jpg"
              alt="Espacio cálido y ordenado de Pharma-Wasi"
              className="about-hero__image"
              width={1200}
              height={900}
            />
          </figure>
        </div>
      </header>

      <section className="section" aria-labelledby="standards-heading">
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <span className="section-eyebrow">Estándares de calidad</span>
              <h2 id="standards-heading" className="section-title">
                Cómo cuidamos cada pedido
              </h2>
            </div>
          </div>

          <div className="about-standards">
            {STANDARDS.map(({ icon: Icon, title, description }) => (
              <article key={title} className="about-standard-card">
                <span className="about-standard-card__icon" aria-hidden="true">
                  <Icon size={22} />
                </span>
                <h3 className="about-standard-card__title">{title}</h3>
                <p className="about-standard-card__desc">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="section section--subtle"
        aria-labelledby="contact-heading"
      >
        <div className="container about-contact">
          <div>
            <span className="section-eyebrow">Canales de atención</span>
            <h2 id="contact-heading" className="section-title">
              Estamos para orientarte
            </h2>
            <p className="section-subtitle">
              Comunícate con nuestro equipo para consultas sobre disponibilidad,
              horarios de entrega o verificación de recetas médicas.
            </p>
          </div>

          <ul className="about-contact__grid">
            <li className="about-contact__card">
              <MapPin size={20} aria-hidden="true" />
              <div>
                <strong>Sucursal central</strong>
                <p>{APP_CONFIG.contact.address}</p>
              </div>
            </li>
            <li className="about-contact__card">
              <Phone size={20} aria-hidden="true" />
              <div>
                <strong>Teléfono y WhatsApp</strong>
                <p>
                  {APP_CONFIG.contact.phone} · {APP_CONFIG.contact.whatsapp}
                </p>
              </div>
            </li>
            <li className="about-contact__card">
              <Mail size={20} aria-hidden="true" />
              <div>
                <strong>Correo electrónico</strong>
                <p>
                  <a href={`mailto:${APP_CONFIG.contact.email}`}>
                    {APP_CONFIG.contact.email}
                  </a>
                </p>
              </div>
            </li>
            <li className="about-contact__card">
              <Clock size={20} aria-hidden="true" />
              <div>
                <strong>Horario de atención</strong>
                <p>{APP_CONFIG.contact.hours}</p>
              </div>
            </li>
          </ul>
        </div>
      </section>
    </div>
  )
}
