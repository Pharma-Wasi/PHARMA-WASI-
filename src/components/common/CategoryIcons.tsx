import type { UnifiedCategoryId } from '@/config/categories'
import './CategoryIcons.css'

export type CategoryIllustrationId = UnifiedCategoryId | 'ofertas'

const CATEGORY_3D_ICON_PATHS: Readonly<
  Record<UnifiedCategoryId, string>
> = {
  medicamentos: '/icons-3d/medicamentos.webp',
  vitaminas: '/icons-3d/vitaminas.webp',
  'cuidado-personal': '/icons-3d/cuidado-personal.webp',
  dermocosmetica: '/icons-3d/dermocosmetica.webp',
  'mama-y-bebe': '/icons-3d/mama-bebe.webp',
  'primeros-auxilios': '/icons-3d/primeros-auxilios.webp',
  'equipos-medicos': '/icons-3d/equipos-medicos.webp',
  nutricion: '/icons-3d/nutricion.webp',
  'cuidado-bucal': '/icons-3d/cuidado-bucal.webp',
}

function has3DCategoryIcon(
  id: CategoryIllustrationId,
): id is UnifiedCategoryId {
  return id in CATEGORY_3D_ICON_PATHS
}

interface CategoryIllustrationProps {
  id: CategoryIllustrationId
  size?: number
  className?: string
  eager?: boolean
}

export function CategoryIllustration({
  id,
  size = 64,
  className,
  eager = false,
}: CategoryIllustrationProps) {
  if (has3DCategoryIcon(id)) {
    const imgClassName = className
      ? `cat-icon-3d__img ${className}`
      : 'cat-icon-3d__img'

    return (
      <img
        src={CATEGORY_3D_ICON_PATHS[id]}
        alt=""
        width={size}
        height={size}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className={imgClassName}
      />
    )
  }

  const svgClassName = className ? `cat-icon-svg ${className}` : 'cat-icon-svg'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={svgClassName}
    >
      {/* Caja de regalo/oferta */}
      <rect x="31" y="31" width="23" height="20" rx="3" fill="#EA580C" />
      <rect x="29" y="26" width="27" height="6" rx="2" fill="#F97316" />
      <rect x="40.5" y="26" width="4" height="25" fill="#FEF3C7" />
      <path d="M42.5 26C39 20 33 21 34 25C35 26.5 40 26 42.5 26Z" fill="#FDBA74" />
      <path d="M42.5 26C46 20 52 21 51 25C50 26.5 45 26 42.5 26Z" fill="#FDBA74" />
      {/* Etiqueta de porcentaje */}
      <g transform="rotate(-14 25 31)">
        <path
          d="M14 14H28L38 24V44C38 46.2 36.2 48 34 48H14C11.8 48 10 46.2 10 44V18C10 15.8 11.8 14 14 14Z"
          fill="#F97316"
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        <circle cx="17" cy="21" r="2.4" fill="#FFFFFF" />
        <circle cx="20" cy="31.5" r="2.5" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="29" cy="38.5" r="2.5" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M29.5 30L19.5 40" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  )
}
