import { APP_CONFIG } from '@/config/app.config'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './FloatingWhatsAppButton.css'

export function FloatingWhatsAppButton() {
  const whatsappUrl = buildGeneralInquiryUrl('una consulta farmacéutica')

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      id="floating-whatsapp-btn"
      className="floating-wa"
      aria-label={`Pedir o consultar por WhatsApp al ${APP_CONFIG.whatsappDisplay}`}
    >
      <span className="floating-wa__tooltip" aria-hidden="true">
        ¿Te ayudamos? Escríbenos
      </span>
      <span className="floating-wa__medallion" aria-hidden="true">
        <img
          src="/icons-3d/whatsapp.webp"
          alt=""
          width={58}
          height={58}
          loading="eager"
          decoding="async"
          draggable={false}
          className="floating-wa__img"
        />
      </span>
    </a>
  )
}
