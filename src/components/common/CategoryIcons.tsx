import type { UnifiedCategoryId } from '@/config/categories'
import './CategoryIcons.css'

export type CategoryIllustrationId = UnifiedCategoryId | 'ofertas'

const CATEGORY_3D_ICON_PATHS: Readonly<
  Record<CategoryIllustrationId, string>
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
  ofertas: '/icons-3d/ofertas-especiales.webp',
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
