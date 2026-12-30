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
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="floating-wa__icon"
      >
        <path
          d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.04 14.69 2 12.04 2Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M9.1 8.5C8.92 8.1 8.73 8.09 8.55 8.08H8.08C7.92 8.08 7.65 8.14 7.43 8.38C7.2 8.63 6.57 9.22 6.57 10.42C6.57 11.62 7.45 12.78 7.57 12.94C7.69 13.1 9.27 15.66 11.77 16.64C13.84 17.46 14.27 17.3 14.72 17.26C15.17 17.22 16.17 16.67 16.37 16.09C16.58 15.52 16.58 15.03 16.51 14.93C16.45 14.83 16.29 14.77 16.04 14.65C15.8 14.53 14.59 13.94 14.37 13.86C14.15 13.78 13.98 13.74 13.82 13.98C13.66 14.22 13.19 14.77 13.05 14.93C12.91 15.09 12.76 15.11 12.52 14.99C12.27 14.87 11.49 14.61 10.56 13.78C9.83 13.13 9.34 12.33 9.2 12.09C9.06 11.85 9.18 11.72 9.31 11.59C9.42 11.48 9.56 11.3 9.68 11.16C9.8 11.02 9.84 10.91 9.92 10.75C10 10.59 9.96 10.45 9.9 10.33C9.84 10.21 9.36 9.05 9.1 8.5Z"
          fill="currentColor"
        />
      </svg>
    </a>
  )
}
