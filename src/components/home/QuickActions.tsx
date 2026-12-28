import { usePrescriptionModal } from '@/hooks/usePrescriptionModal'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './QuickActions.css'

interface QuickActionsProps {
  onDeliveryClick?: () => void
}

function RxIllustration() {
  return (
    <svg width="52" height="52" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="14" y="10" width="32" height="42" rx="5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.4" />
      <rect x="23" y="6" width="14" height="8" rx="2.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.2" />
      <path d="M22 25h16M22 33h12M22 41h9" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M40 31l9-9 4 4-9 9-5 1 1-5Z" fill="#F59E0B" stroke="#EA8C15" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="48" cy="48" r="9" fill="#F59E0B" />
      <path d="M48 52v-8m0 0-3.5 3.5M48 44l3.5 3.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function DeliveryIllustration() {
  return (
    <svg width="52" height="52" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="14" y="11" width="30" height="22" rx="3.5" fill="#FFEDD5" stroke="#F59E0B" strokeWidth="2.4" />
      <path d="M14 19h30M29 11v8" stroke="#EA8C15" strokeWidth="2.2" />
      <rect x="18" y="33" width="32" height="17" rx="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.4" />
      <circle cx="24" cy="52" r="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.6" />
      <circle cx="44" cy="52" r="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.6" />
      <path d="M35 38h7l3 5" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 22h4M5 29h6" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

function PharmacistIllustration() {
  return (
    <svg width="52" height="52" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="20" y="10" width="24" height="44" rx="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.6" />
      <rect x="24" y="15" width="16" height="30" rx="2" fill="#E0F2FE" />
      <circle cx="32" cy="49.5" r="2" fill="#0284C7" />
      <path d="M14 22v12a9 9 0 0 0 18 0v-6" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="14" cy="19" r="3.5" fill="#F59E0B" />
      <path d="M32 23v9M27.5 27.5h9" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="46" cy="19" r="8" fill="#16A34A" />
      <path d="M42.5 19h7M46 15.5v7" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function QuickActions({ onDeliveryClick }: QuickActionsProps) {
  const { openModal } = usePrescriptionModal()
  const whatsappUrl = buildGeneralInquiryUrl('asesoramiento farmacéutico online')

  return (
    <section className="section quick-actions-section" aria-label="Acciones rápidas">
      <div className="container quick-actions__grid">
        <button
          type="button"
          id="quick-action-rx"
          className="quick-action-card"
          onClick={openModal}
        >
          <span className="quick-action-card__media">
            <RxIllustration />
          </span>
          <span className="quick-action-card__body">
            <strong className="quick-action-card__title">
              Subir Receta Médica
            </strong>
            <span className="quick-action-card__desc">
              Cotiza y pide tus recetas al instante.
            </span>
          </span>
        </button>

        <button
          type="button"
          id="quick-action-delivery"
          className="quick-action-card"
          onClick={onDeliveryClick}
        >
          <span className="quick-action-card__media">
            <DeliveryIllustration />
          </span>
          <span className="quick-action-card__body">
            <strong className="quick-action-card__title">
              Delivery Rápido
            </strong>
            <span className="quick-action-card__desc">
              Envío seguro hasta la puerta de tu hogar en Cochabamba.
            </span>
          </span>
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          id="quick-action-whatsapp"
          className="quick-action-card"
        >
          <span className="quick-action-card__media">
            <PharmacistIllustration />
          </span>
          <span className="quick-action-card__body">
            <strong className="quick-action-card__title">
              Farmacéutico Online
            </strong>
            <span className="quick-action-card__desc">
              Asistencia profesional y pedidos directos por WhatsApp.
            </span>
          </span>
        </a>
      </div>
    </section>
  )
}
