import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, ChevronRight, ExternalLink, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import { UiIcon3D } from '@/components/common/UiIcon3D'
import { WhatsAppIcon3D } from '@/components/common/WhatsAppIcon3D'
import { APP_CONFIG, STORE_HOURS } from '@/config/app.config'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import {
  buildGeneralInquiryUrl,
  buildPrescriptionWhatsAppUrl,
  buildWhatsAppUrl,
} from '@/utils/whatsapp'
import './ContactPage.css'

const CONTACT_TOPICS = [
  'Cotizar medicamento o producto',
  'Asesoramiento farmacéutico',
  'Pedido a domicilio en Sacaba / Cochabamba',
  'Consulta general',
] as const

export default function ContactPage() {
  useDocumentMeta({
    title: 'Contacto',
    description:
      'Comunícate con Farmacia Pharma-Wasi en Sacaba y Cochabamba. WhatsApp directo, envío de recetas médicas, dirección, horarios y formulario rápido.',
  })

  const [name, setName] = useState('')
  const [topic, setTopic] = useState<string>(CONTACT_TOPICS[0])
  const [message, setMessage] = useState('')
  const [lastWhatsAppUrl, setLastWhatsAppUrl] = useState<string | null>(null)

  const directWhatsAppUrl = buildGeneralInquiryUrl(
    'una consulta farmacéutica o pedido',
  )
  const prescriptionWhatsAppUrl = buildPrescriptionWhatsAppUrl()
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    APP_CONFIG.contact.address,
  )}`

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanMessage = message.trim()
    if (!cleanName || !cleanMessage) return

    const formattedMessage = [
      `Hola ${APP_CONFIG.name}, soy ${cleanName}.`,
      `Motivo: ${topic}.`,
      `Mensaje: ${cleanMessage}`,
    ].join('\n')

    const url = buildWhatsAppUrl(formattedMessage)
    setLastWhatsAppUrl(url)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="contact-page">
      <div className="container">
        <nav className="page-breadcrumb" aria-label="Ruta de navegación">
          <Link to="/" className="page-breadcrumb__link">
            Inicio
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="page-breadcrumb__current" aria-current="page">
            Contacto
          </span>
        </nav>

        <header className="contact-hero">
          <span className="section-eyebrow">
            CONTACTO Y ATENCIÓN FARMACÉUTICA
          </span>
          <h1 className="contact-hero__title">
            Estamos cerca para cuidar la salud de tu hogar
          </h1>
          <p className="contact-hero__subtitle">
            Escríbenos por WhatsApp, envíanos tu receta médica o visítanos en
            nuestra sucursal en Sacaba, Cochabamba.
          </p>
          <div className="contact-hero__actions">
            <a
              href={directWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              id="contact-whatsapp-cta"
              className="btn btn-whatsapp btn-lg"
            >
              <WhatsAppIcon3D size={22} />
              Pedir o consultar por WhatsApp
            </a>
            <a
              href={prescriptionWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              id="contact-rx-cta"
              className="btn btn-primary btn-lg"
            >
              <UiIcon3D name="receta" size={20} variant="badge" eager />
              Enviar receta por WhatsApp
            </a>
          </div>
        </header>

        <div className="contact-layout">
          <section
            className="contact-channels"
            aria-labelledby="contact-channels-heading"
          >
            <h2
              id="contact-channels-heading"
              className="contact-section-heading"
            >
              Canales directos de atención
            </h2>

            <div className="contact-channels__list">
              <article className="contact-channel-card">
                <UiIcon3D
                  name="whatsapp"
                  size={44}
                  variant="surface"
                  eager
                  className="contact-channel-card__icon"
                />
                <div className="contact-channel-card__body">
                  <h3 className="contact-channel-card__title">
                    WhatsApp y pedidos rápidos
                  </h3>
                  <a
                    href={directWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-channel-card__highlight contact-channel-card__highlight--wa"
                  >
                    {APP_CONFIG.whatsappDisplay}
                  </a>
                  <p className="contact-channel-card__desc">
                    Cotizaciones, disponibilidad de medicamentos y envíos a
                    domicilio en Sacaba y Cochabamba.
                  </p>
                </div>
              </article>

              <article className="contact-channel-card">
                <UiIcon3D
                  name="ubicacion"
                  size={44}
                  variant="surface"
                  eager
                  className="contact-channel-card__icon"
                />
                <div className="contact-channel-card__body">
                  <h3 className="contact-channel-card__title">
                    Nuestra sucursal
                  </h3>
                  <p className="contact-channel-card__desc">
                    {APP_CONFIG.contact.address}
                  </p>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-channel-card__link"
                  >
                    Ver ubicación en Google Maps
                    <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </article>

              <article className="contact-channel-card">
                <UiIcon3D
                  name="reloj"
                  size={44}
                  variant="surface"
                  eager
                  className="contact-channel-card__icon"
                />
                <div className="contact-channel-card__body">
                  <h3 className="contact-channel-card__title">
                    Horario de atención
                  </h3>
                  <p className="contact-channel-card__highlight">
                    {STORE_HOURS}
                  </p>
                  <p className="contact-channel-card__desc">
                    Atención continua y asesoramiento farmacéutico profesional.
                  </p>
                </div>
              </article>

              <article className="contact-channel-card">
                <UiIcon3D
                  name="correo"
                  size={44}
                  variant="surface"
                  eager
                  className="contact-channel-card__icon"
                />
                <div className="contact-channel-card__body">
                  <h3 className="contact-channel-card__title">
                    Correo electrónico y redes
                  </h3>
                  <a
                    href={`mailto:${APP_CONFIG.contact.email}`}
                    className="contact-channel-card__link"
                  >
                    {APP_CONFIG.contact.email}
                  </a>
                  <div className="contact-socials">
                    <a
                      href={APP_CONFIG.social.facebook.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-social-pill"
                    >
                      Facebook: {APP_CONFIG.social.facebook.label}
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                    <a
                      href={APP_CONFIG.social.tiktok.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-social-pill"
                    >
                      TikTok: {APP_CONFIG.social.tiktok.label}
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <section
            className="contact-form-card"
            aria-labelledby="contact-form-heading"
          >
            <h2 id="contact-form-heading" className="contact-form-card__title">
              Envíanos tu consulta directa
            </h2>
            <p className="contact-form-card__subtitle">
              Completa tus datos y abriremos tu mensaje listo en el WhatsApp
              oficial de {APP_CONFIG.name}.
            </p>

            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="contact-field">
                <label htmlFor="contact-name" className="contact-field__label">
                  Nombre completo
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  className="contact-field__input"
                  placeholder="Ej. María Quispe"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-topic" className="contact-field__label">
                  Motivo
                </label>
                <select
                  id="contact-topic"
                  className="contact-field__input"
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                >
                  {CONTACT_TOPICS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="contact-field">
                <label
                  htmlFor="contact-message"
                  className="contact-field__label"
                >
                  Tu mensaje
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  className="contact-field__textarea"
                  placeholder="Cuéntanos qué medicamento, producto o consulta necesitas..."
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />
              </div>

              <button
                type="submit"
                id="contact-form-submit"
                className="btn btn-whatsapp btn-lg btn-block"
              >
                <Send size={17} aria-hidden="true" />
                Continuar por WhatsApp
              </button>

              {lastWhatsAppUrl && (
                <p className="contact-form__hint" role="status">
                  Tu mensaje está listo. Si no se abrió WhatsApp
                  automáticamente,{' '}
                  <a
                    href={lastWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    haz clic aquí para abrir el chat
                  </a>
                  .
                </p>
              )}
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}
