import { ArrowRight, Compass, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { UiIcon3D } from '@/components/common/UiIcon3D'
import type { UiIcon3DName } from '@/components/common/UiIcon3D'
import { APP_CONFIG, STORE_HOURS } from '@/config/app.config'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './AboutPage.css'

const STANDARDS: ReadonlyArray<{
  icon: UiIcon3DName
  title: string
  description: string
}> = [
  {
    icon: 'escudo',
    title: 'Productos originales garantizados',
    description:
      'Trabajamos con laboratorios autorizados en Bolivia y diferenciamos con claridad productos de venta libre y sujetos a receta médica.',
  },
  {
    icon: 'termometro',
    title: 'Almacenamiento controlado',
    description:
      'Cuidamos la temperatura, conservación y trazabilidad de cada lote desde nuestra sucursal en Cochabamba hasta tu hogar.',
  },
  {
    icon: 'corazon',
    title: 'Vocación de hogar',
    description:
      '«Wasi» significa hogar en quechua: brindamos atención farmacéutica cercana, rápida y confiable para toda la familia.',
  },
]

export default function AboutPage() {
  useDocumentMeta({
    title: 'Nosotros',
    description:
      'Conoce la misión, visión, historia y ubicación de Farmacia Pharma-Wasi en Sacaba y Cochabamba, Bolivia. La salud de tu hogar es nuestra prioridad.',
  })

  const whatsappUrl = buildGeneralInquiryUrl()
  const formattedHours = STORE_HOURS.replace(/^horario:\s*/i, '').trim()

  return (
    <div className="about-page">
      <header className="about-hero">
        <div className="container about-hero__grid">
          <div className="about-hero__copy">
            <span className="section-eyebrow">Sobre {APP_CONFIG.name}</span>
            <h1 className="about-hero__title">{APP_CONFIG.slogan}</h1>
            <p className="about-hero__text">
              En <strong>{APP_CONFIG.name}</strong> unimos atención farmacéutica
              profesional con la cercanía del cuidado familiar en Sacaba y
              Cochabamba. Puedes cotizar tus recetas médicas, consultar con
              nuestros farmacéuticos y recibir tu pedido directo en casa.
            </p>
            <div className="about-hero__actions">
              <Link to="/catalogo" className="btn btn-primary btn-lg">
                Explorar catálogo
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/contacto" className="btn btn-secondary btn-lg">
                Ir a Contacto
              </Link>
            </div>
          </div>

          <figure className="about-hero__figure">
            <img
              src="/images/hero-pharmacist.jpg"
              alt="Equipo farmacéutico de Pharma-Wasi preparando un pedido"
              className="about-hero__image"
              width={1200}
              height={900}
            />
          </figure>
        </div>
      </header>

      <section
        id="mision-vision"
        className="section about-purpose"
        aria-labelledby="mission-vision-heading"
      >
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <span className="section-eyebrow">
                Nuestro propósito en Sacaba y Cochabamba
              </span>
              <h2 id="mission-vision-heading" className="section-title">
                Misión y Visión
              </h2>
              <p className="section-subtitle">
                Cada recomendación y cada entrega nacen de un mismo compromiso:
                cuidar a tu familia con cercanía, ética y respaldo profesional.
              </p>
            </div>
          </div>

          <div className="about-purpose__grid">
            <article className="about-purpose-card about-purpose-card--mission">
              <img
                src="/images/about-mision.webp"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="about-purpose-card__bg"
                width={960}
                height={640}
              />
              <div
                className="about-purpose-card__overlay"
                aria-hidden="true"
              />
              <div className="about-purpose-card__content">
                <div
                  className="about-purpose-card__badge about-purpose-card__badge--mission"
                  aria-hidden="true"
                >
                  <Target size={24} />
                </div>
                <h3 className="about-purpose-card__title">Nuestra Misión</h3>
                <p className="about-purpose-card__text">
                  Brindar a las familias de Sacaba y Cochabamba acceso oportuno
                  a medicamentos originales, productos de cuidado personal y
                  orientación farmacéutica cálida y ética. Acompañamos el
                  bienestar de cada hogar desde nuestra sucursal y a través de
                  una atención ágil por WhatsApp, con entregas seguras a
                  domicilio.
                </p>
              </div>
            </article>

            <article className="about-purpose-card about-purpose-card--vision">
              <img
                src="/images/about-vision.webp"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="about-purpose-card__bg"
                width={960}
                height={640}
              />
              <div
                className="about-purpose-card__overlay"
                aria-hidden="true"
              />
              <div className="about-purpose-card__content">
                <div
                  className="about-purpose-card__badge about-purpose-card__badge--vision"
                  aria-hidden="true"
                >
                  <Compass size={24} />
                </div>
                <h3 className="about-purpose-card__title">Nuestra Visión</h3>
                <p className="about-purpose-card__text">
                  Consolidarnos como la farmacia familiar referente en Sacaba y
                  Cochabamba por nuestra calidez humana, confianza profesional y
                  modernidad digital, integrando el trato cercano de siempre con
                  herramientas simples que acerquen la salud a cada hogar
                  boliviano sin esperas ni barreras.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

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
            {STANDARDS.map(({ icon, title, description }) => (
              <article key={title} className="about-standard-card">
                <UiIcon3D
                  name={icon}
                  size={60}
                  variant="medallion"
                  className="about-standard-card__medallion"
                />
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
            <span className="section-eyebrow">Visítanos o escríbenos</span>
            <h2 id="contact-heading" className="section-title">
              Estamos en Sacaba y Cochabamba para orientarte
            </h2>
            <p className="section-subtitle">
              Atendemos consultas sobre disponibilidad, precios en Bolivianos
              (Bs.) y validación de recetas médicas.
            </p>
          </div>

          <div className="about-contact__grid">
            <article className="about-contact__card">
              <div className="about-contact__card-head">
                <UiIcon3D
                  name="ubicacion"
                  size={42}
                  variant="surface"
                  className="about-contact__icon-3d"
                />
                <div className="about-contact__head-copy">
                  <span className="about-contact__eyebrow">UBICACIÓN</span>
                  <h3 className="about-contact__title">Sucursal Pharma-Wasi</h3>
                </div>
              </div>
              <div className="about-contact__card-body">
                <p className="about-contact__desc">
                  {APP_CONFIG.contact.address}
                </p>
              </div>
              <a
                href={APP_CONFIG.contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="about-contact__action"
              >
                Abrir en Google Maps
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            </article>

            <article className="about-contact__card">
              <div className="about-contact__card-head">
                <UiIcon3D
                  name="whatsapp"
                  size={42}
                  variant="surface"
                  className="about-contact__icon-3d"
                />
                <div className="about-contact__head-copy">
                  <span className="about-contact__eyebrow">
                    ATENCIÓN INMEDIATA
                  </span>
                  <h3 className="about-contact__title">WhatsApp directo</h3>
                </div>
              </div>
              <div className="about-contact__card-body">
                <p className="about-contact__value about-contact__value--wa">
                  {APP_CONFIG.whatsappDisplay}
                </p>
                <p className="about-contact__desc">
                  Cotizaciones, disponibilidad de medicamentos y envíos a
                  domicilio.
                </p>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="about-contact__action about-contact__action--wa"
              >
                Escribir por WhatsApp
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            </article>

            <article className="about-contact__card">
              <div className="about-contact__card-head">
                <UiIcon3D
                  name="reloj"
                  size={42}
                  variant="surface"
                  className="about-contact__icon-3d"
                />
                <div className="about-contact__head-copy">
                  <span className="about-contact__eyebrow">TODOS LOS DÍAS</span>
                  <h3 className="about-contact__title">Horario de atención</h3>
                </div>
              </div>
              <div className="about-contact__card-body">
                <p className="about-contact__value">{formattedHours}</p>
                <p className="about-contact__desc">
                  Atención continua en sucursal y orientación farmacéutica
                  profesional.
                </p>
              </div>
            </article>

            <article className="about-contact__card">
              <div className="about-contact__card-head">
                <UiIcon3D
                  name="correo"
                  size={42}
                  variant="surface"
                  className="about-contact__icon-3d"
                />
                <div className="about-contact__head-copy">
                  <span className="about-contact__eyebrow">
                    CONTACTO OFICIAL
                  </span>
                  <h3 className="about-contact__title">Correo electrónico</h3>
                </div>
              </div>
              <div className="about-contact__card-body">
                <a
                  href={`mailto:${APP_CONFIG.contact.email}`}
                  className="about-contact__email"
                >
                  {APP_CONFIG.contact.email}
                </a>
                <p className="about-contact__desc">
                  Consultas generales, sugerencias y atención al cliente.
                </p>
              </div>
            </article>

            <article className="about-contact__social-card">
              <div className="about-contact__social-copy">
                <span className="about-contact__eyebrow">
                  COMUNIDAD PHARMA-WASI
                </span>
                <h3 className="about-contact__social-title">
                  Síguenos en nuestras redes sociales
                </h3>
                <p className="about-contact__social-desc">
                  Consejos de salud, promociones y novedades de nuestra farmacia
                  en Sacaba y Cochabamba.
                </p>
              </div>

              <div className="about-contact__social-actions">
                <a
                  href={APP_CONFIG.social.facebook.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="about-social-facebook"
                  className="about-social-btn about-social-btn--facebook"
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
                  id="about-social-tiktok"
                  className="about-social-btn about-social-btn--tiktok"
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
            </article>
          </div>
        </div>
      </section>
    </div>
  )
}
