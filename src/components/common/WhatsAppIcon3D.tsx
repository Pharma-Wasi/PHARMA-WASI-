import './WhatsAppIcon3D.css'

const WHATSAPP_3D_ICON_SRC = '/icons-3d/whatsapp.webp'

interface WhatsAppIcon3DProps {
  size?: number
  variant?: 'badge' | 'surface'
  className?: string
}

export function WhatsAppIcon3D({
  size = 20,
  variant = 'badge',
  className,
}: WhatsAppIcon3DProps) {
  const classes = [
    'wa-icon-3d',
    `wa-icon-3d--${variant}`,
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span
      className={classes}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <img
        src={WHATSAPP_3D_ICON_SRC}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="wa-icon-3d__img"
      />
    </span>
  )
}
