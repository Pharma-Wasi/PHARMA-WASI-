import { MessageCircle, Upload } from 'lucide-react'
import { APP_CONFIG } from '@/config/app.config'
import { usePrescriptionModal } from '@/hooks/usePrescriptionModal'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './InstantOrderCard.css'

function PrescriptionWhatsAppGraphic() {
  return (
    <svg
      className="instant-card__graphic"
      width="160"
      height="136"
      viewBox="0 0 160 136"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="80" cy="70" r="56" fill="#DBEAFE" opacity="0.55" />

      {/* Portapapeles de receta médica */}
      <g transform="rotate(-5 92 66)">
        <rect
          x="62"
          y="22"
          width="58"
          height="78"
          rx="8"
          fill="#FFFFFF"
          stroke="#BFDBFE"
          strokeWidth="2"
        />
        <rect x="78" y="16" width="26" height="12" rx="4" fill="#94A3B8" />
        <rect x="85" y="18.5" width="12" height="5" rx="2.5" fill="#E2E8F0" />
        <path
          d="M78 40V52M72 46H84"
          stroke="#0284C7"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <rect x="92" y="42" width="18" height="3.5" rx="1.75" fill="#CBD5E1" />
        <rect x="92" y="49" width="14" height="3.5" rx="1.75" fill="#E2E8F0" />
        <rect x="72" y="62" width="38" height="3.5" rx="1.75" fill="#CBD5E1" />
        <rect x="72" y="70" width="32" height="3.5" rx="1.75" fill="#E2E8F0" />
        <rect x="72" y="78" width="24" height="3.5" rx="1.75" fill="#E2E8F0" />
        <rect x="72" y="86" width="34" height="3.5" rx="1.75" fill="#CBD5E1" />
      </g>

      {/* Burbuja de WhatsApp limpia */}
      <g filter="url(#waShadow)">
        <path
          d="M52 38C34.3269 38 20 51.8792 20 69C20 75.8622 22.3037 82.2044 26.2043 87.3422L22 103L38.686 98.485C42.847 100.112 47.3346 101 52 101C69.6731 101 84 87.1208 84 70C84 52.8792 69.6731 38 52 38Z"
          fill="#25D366"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M44.5 58.2C43.9 56.9 43.2 56.9 42.6 56.8H41.1C40.5 56.8 39.6 57.1 38.9 57.9C38.1 58.7 36 60.7 36 64.6C36 68.5 38.9 72.3 39.3 72.8C39.7 73.3 45 81.8 53.3 85.1C60.2 87.8 61.6 87.3 63.1 87.1C64.6 87 67.9 85.1 68.6 83.2C69.3 81.3 69.3 79.7 69.1 79.3C68.9 78.9 68.3 78.7 67.5 78.3C66.7 77.9 62.7 75.9 61.9 75.6C61.1 75.3 60.6 75.2 60 76C59.4 76.8 57.9 78.7 57.4 79.2C56.9 79.7 56.4 79.8 55.6 79.4C54.8 79 52.2 78.1 49.1 75.4C46.7 73.3 45.1 70.7 44.6 69.9C44.1 69.1 44.5 68.6 45 68.2C45.4 67.8 45.9 67.2 46.3 66.7C46.7 66.2 46.8 65.8 47.1 65.3C47.4 64.8 47.2 64.3 47 63.9C46.8 63.5 45.3 59.8 44.5 58.2Z"
          fill="#FFFFFF"
        />
      </g>

      {/* Estetoscopio minimalista */}
      <path
        d="M112 66V79C112 88.9411 103.941 97 94 97H92C85.3726 97 80 102.373 80 109C80 115.627 85.3726 121 92 121H104C112.837 121 120 113.837 120 105V99"
        stroke="#0A2540"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M104 61V69C104 73.4183 107.582 77 112 77C116.418 77 120 73.4183 120 69V61"
        stroke="#0A2540"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="104" cy="59" r="3" fill="#0284C7" />
      <circle cx="120" cy="59" r="3" fill="#0284C7" />
      <circle
        cx="120"
        cy="98"
        r="9"
        fill="#FFFFFF"
        stroke="#0A2540"
        strokeWidth="3"
      />
      <circle cx="120" cy="98" r="4" fill="#94A3B8" />

      <defs>
        <filter
          id="waShadow"
          x="12"
          y="34"
          width="80"
          height="81"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feDropShadow
            dx="0"
            dy="6"
            stdDeviation="4"
            floodColor="#0A2540"
            floodOpacity="0.16"
          />
        </filter>
      </defs>
    </svg>
  )
}

export function InstantOrderCard() {
  const { openModal } = usePrescriptionModal()
  const whatsappUrl = buildGeneralInquiryUrl(
    'un pedido o cotización de receta médica',
  )

  return (
    <article className="instant-card" aria-labelledby="instant-order-heading">
      <div className="instant-card__media">
        <PrescriptionWhatsAppGraphic />
      </div>

      <div className="instant-card__body">
        <h2 id="instant-order-heading" className="instant-card__title">
          Pedidos y Recetas al Instante
        </h2>
        <p className="instant-card__subtitle">
          Escríbenos al <strong>{APP_CONFIG.whatsappDisplay}</strong> o sube tu
          receta. Atención farmacéutica en minutos.
        </p>

        <div className="instant-card__actions">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            id="instant-wa-btn"
            className="btn btn-whatsapp instant-card__btn"
          >
            <MessageCircle size={16} aria-hidden="true" />
            Pedir por WhatsApp
          </a>
          <button
            type="button"
            id="instant-upload-rx-btn"
            className="btn btn-primary instant-card__btn"
            onClick={openModal}
          >
            <Upload size={16} aria-hidden="true" />
            Subir Foto / PDF
          </button>
        </div>
      </div>
    </article>
  )
}
