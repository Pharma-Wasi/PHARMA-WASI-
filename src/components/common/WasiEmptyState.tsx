import { Link } from 'react-router-dom'
import { WhatsAppIcon3D } from '@/components/common/WhatsAppIcon3D'
import { buildWhatsAppUrl } from '@/utils/whatsapp'
import './WasiEmptyState.css'

export interface WasiEmptyStateProps {
  searchTerm?: string
  badge?: string
  title?: string
  subtitle?: string
  whatsappTopic?: string
  secondaryLabel: string
  onSecondaryClick?: () => void
  secondaryTo?: string
  secondaryButtonId?: string
  headingAs?: 'h1' | 'h2'
  variant?: 'card' | 'page'
}

function buildEmptyStateMessage(
  trimmedSearch: string,
  whatsappTopic?: string,
): string {
  if (trimmedSearch) {
    return `Hola Pharma-Wasi, busqué "${trimmedSearch}" en su tienda web y no me apareció en los resultados. ¿Lo tienen disponible en farmacia?`
  }
  if (whatsappTopic?.trim()) {
    return `Hola Pharma-Wasi, ${whatsappTopic.trim()}`
  }
  return 'Hola Pharma-Wasi, estoy buscando un producto que no encontré en la tienda web. ¿Me pueden ayudar a verificar disponibilidad?'
}

export function WasiEmptyState({
  searchTerm,
  badge,
  title,
  subtitle,
  whatsappTopic,
  secondaryLabel,
  onSecondaryClick,
  secondaryTo,
  secondaryButtonId,
  headingAs = 'h2',
  variant = 'card',
}: WasiEmptyStateProps) {
  const trimmedSearch = searchTerm?.trim() ?? ''
  const resolvedTitle =
    title ??
    (trimmedSearch
      ? `No encontramos resultados para "${trimmedSearch}"`
      : 'No encontramos este producto')
  const resolvedSubtitle =
    subtitle ??
    'Es posible que lo tengamos en farmacia bajo otro nombre o presentación. Consúltanos y te ayudamos al instante.'
  const whatsappUrl = buildWhatsAppUrl(
    buildEmptyStateMessage(trimmedSearch, whatsappTopic),
  )

  const HeadingTag = headingAs

  return (
    <div
      className={`wasi-empty wasi-empty--${variant}`}
      role="status"
      aria-live="polite"
    >
      <div className="wasi-empty__visual">
        <img
          src="/images/wasi-sin-resultados.webp"
          alt="Wasi, mascota de Pharma-Wasi, buscando tu producto con una lupa"
          loading="lazy"
          decoding="async"
          className="wasi-empty__image"
        />
      </div>

      {badge && <span className="wasi-empty__badge">{badge}</span>}

      <HeadingTag className="wasi-empty__title">{resolvedTitle}</HeadingTag>

      <p className="wasi-empty__subtitle">{resolvedSubtitle}</p>

      <div className="wasi-empty__actions">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-whatsapp wasi-empty__btn"
        >
          <WhatsAppIcon3D size={20} />
          Consultar por WhatsApp
        </a>

        {secondaryTo ? (
          <Link
            to={secondaryTo}
            id={secondaryButtonId}
            className="btn btn-secondary wasi-empty__btn"
          >
            {secondaryLabel}
          </Link>
        ) : (
          <button
            type="button"
            id={secondaryButtonId}
            className="btn btn-secondary wasi-empty__btn"
            onClick={onSecondaryClick}
          >
            {secondaryLabel}
          </button>
        )}
      </div>
    </div>
  )
}
