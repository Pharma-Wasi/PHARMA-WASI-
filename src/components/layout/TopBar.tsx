import { MessageCircle, ShieldCheck, Zap } from 'lucide-react'
import { APP_CONFIG } from '@/config/app.config'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './TopBar.css'

export function TopBar() {
  const whatsappUrl = buildGeneralInquiryUrl()

  return (
    <div className="top-bar" role="region" aria-label="Información de servicio">
      <div className="container top-bar__inner">
        <span className="top-bar__item">
          <Zap size={13} className="top-bar__icon--orange" aria-hidden="true" />
          Envíos rápidos en {APP_CONFIG.contact.city}
        </span>
        <span className="top-bar__dot" aria-hidden="true">•</span>
        <span className="top-bar__item">
          <ShieldCheck size={13} className="top-bar__icon--blue" aria-hidden="true" />
          Atención farmacéutica profesional
        </span>
        <span className="top-bar__dot" aria-hidden="true">•</span>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="top-bar__item top-bar__link"
        >
          <MessageCircle size={13} className="top-bar__icon--whatsapp" aria-hidden="true" />
          WhatsApp: <strong>{APP_CONFIG.whatsappDisplay}</strong>
        </a>
      </div>
    </div>
  )
}
