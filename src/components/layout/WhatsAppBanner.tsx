import { MessageCircle } from 'lucide-react'
import { APP_CONFIG } from '@/config/app.config'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './WhatsAppBanner.css'

export function WhatsAppBanner() {
  const whatsappUrl = buildGeneralInquiryUrl()

  return (
    <section
      className="whatsapp-banner"
      aria-label="Atención directa por WhatsApp"
    >
      <div className="container whatsapp-banner__inner">
        <p className="whatsapp-banner__text">
          <span className="whatsapp-banner__icon" aria-hidden="true">
            <MessageCircle size={19} />
          </span>
          <span>
            <strong>¿Prefieres pedir por WhatsApp?</strong> Escríbenos al{' '}
            <strong>{APP_CONFIG.whatsappDisplay}</strong> y un farmacéutico te
            atenderá de inmediato.
          </span>
        </p>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          id="banner-whatsapp-btn"
          className="btn btn-secondary whatsapp-banner__btn"
        >
          Pedir por WhatsApp
        </a>
      </div>
    </section>
  )
}
