import './UiIcon3D.css'

export type UiIcon3DName =
  | 'correo'
  | 'escudo'
  | 'receta'
  | 'reloj'
  | 'termometro'
  | 'ubicacion'
  | 'corazon'
  | 'whatsapp'

const UI_3D_ICON_PATHS: Readonly<Record<UiIcon3DName, string>> = {
  correo: '/icons-3d/correo.webp',
  escudo: '/icons-3d/escudo.webp',
  receta: '/icons-3d/receta.webp',
  reloj: '/icons-3d/reloj.webp',
  termometro: '/icons-3d/termometro.webp',
  ubicacion: '/icons-3d/ubicacion.webp',
  corazon: '/icons-3d/corazon.webp',
  whatsapp: '/icons-3d/whatsapp.webp',
}

interface UiIcon3DProps {
  name: UiIcon3DName
  size?: number
  variant?: 'badge' | 'surface' | 'medallion'
  className?: string
  eager?: boolean
}

export function UiIcon3D({
  name,
  size = 22,
  variant = 'surface',
  className,
  eager = false,
}: UiIcon3DProps) {
  const classes = ['ui-icon-3d', `ui-icon-3d--${variant}`, className ?? '']
    .filter(Boolean)
    .join(' ')

  return (
    <span
      className={classes}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <img
        src={UI_3D_ICON_PATHS[name]}
        alt=""
        width={size}
        height={size}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className="ui-icon-3d__img"
      />
    </span>
  )
}
