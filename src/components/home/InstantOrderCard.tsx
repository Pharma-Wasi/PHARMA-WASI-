import { UiIcon3D } from '@/components/common/UiIcon3D'
import { WhatsAppIcon3D } from '@/components/common/WhatsAppIcon3D'
import { APP_CONFIG } from '@/config/app.config'
import { usePrescriptionModal } from '@/hooks/usePrescriptionModal'
import { buildGeneralInquiryUrl } from '@/utils/whatsapp'
import './InstantOrderCard.css'

function InstantOrderMedia() {
  return (
    <div className="instant-card__duo" aria-hidden="true">
      <span className="instant-card__medallion instant-card__medallion--rx">
        <img
          src="/icons-3d/receta.webp"
          alt=""
          width={88}
          height={88}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="instant-card__medallion-img"
        />
      </span>
      <span className="instant-card__medallion instant-card__medallion--wa">
        <img
          src="/icons-3d/whatsapp.webp"
          alt=""
          width={82}
          height={82}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="instant-card__medallion-img"
        />
      </span>
    </div>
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
        <InstantOrderMedia />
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
            <WhatsAppIcon3D size={22} />
            Pedir por WhatsApp
          </a>
          <button
            type="button"
            id="instant-upload-rx-btn"
            className="btn btn-primary instant-card__btn"
            onClick={openModal}
          >
            <UiIcon3D name="receta" size={22} variant="badge" />
            Subir Foto / PDF
          </button>
        </div>
      </div>
    </article>
  )
}
