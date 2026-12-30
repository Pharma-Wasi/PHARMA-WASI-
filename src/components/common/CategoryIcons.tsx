import type { UnifiedCategoryId } from '@/config/categories'

export type CategoryIllustrationId = UnifiedCategoryId | 'ofertas'

interface CategoryIllustrationProps {
  id: CategoryIllustrationId
  size?: number
  className?: string
}

export function CategoryIllustration({
  id,
  size = 64,
  className,
}: CategoryIllustrationProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    fill: 'none',
    'aria-hidden': true as const,
    className,
  }

  switch (id) {
    case 'medicamentos':
      return (
        <svg {...common}>
          {/* Blister clínico */}
          <g transform="rotate(-14 23 33)">
            <rect x="10" y="13" width="22" height="36" rx="4" fill="#E2ECF5" stroke="#94A3B8" strokeWidth="1.4" />
            <rect x="13" y="16" width="16" height="30" rx="2" fill="#F8FBFF" />
            <circle cx="17" cy="21" r="2.6" fill="#CBD5E1" />
            <circle cx="25" cy="21" r="2.6" fill="#CBD5E1" />
            <circle cx="17" cy="30" r="2.6" fill="#0284C7" fillOpacity="0.35" />
            <circle cx="25" cy="30" r="2.6" fill="#CBD5E1" />
            <circle cx="17" cy="39" r="2.6" fill="#CBD5E1" />
            <circle cx="25" cy="39" r="2.6" fill="#CBD5E1" />
          </g>
          {/* Frasco ámbar */}
          <rect x="30" y="18" width="21" height="32" rx="4.5" fill="#92400E" />
          <rect x="30" y="18" width="6" height="32" rx="3" fill="#B45309" opacity="0.55" />
          <rect x="28.5" y="13" width="24" height="6.5" rx="2" fill="#0A2540" />
          <rect x="30" y="27" width="21" height="14" fill="#F8FAFC" />
          <rect x="33.5" y="30.5" width="11" height="2.4" rx="1.2" fill="#0284C7" />
          <rect x="33.5" y="35" width="14" height="2" rx="1" fill="#CBD5E1" />
          {/* Cápsulas */}
          <g transform="rotate(-22 48 51)">
            <rect x="41" y="48" width="15" height="6.5" rx="3.25" fill="#0284C7" />
            <path d="M48.5 48H52.75C54.54 48 56 49.46 56 51.25C56 53.04 54.54 54.5 52.75 54.5H48.5V48Z" fill="#F97316" />
          </g>
        </svg>
      )

    case 'vitaminas':
      return (
        <svg {...common}>
          {/* Frasco vitamínico */}
          <rect x="15" y="18" width="24" height="34" rx="5" fill="#FFFFFF" stroke="#E2B963" strokeWidth="1.4" />
          <rect x="14" y="12" width="26" height="7" rx="2.5" fill="#D97706" />
          <rect x="15" y="26" width="24" height="17" fill="#F59E0B" />
          <rect x="18.5" y="30" width="12" height="2.5" rx="1.25" fill="#FFFFFF" />
          <rect x="18.5" y="35" width="16" height="2" rx="1" fill="#FEF3C7" />
          <circle cx="29.5" cy="48.5" r="2.2" fill="#FDE68A" />
          {/* Hoja verde */}
          <path d="M46 21C51 15 57 16 57 16C57 16 57 22 52 26C48 29 45 26 46 21Z" fill="#16A34A" />
          <path d="M46 26L54 18.5" stroke="#DCFCE7" strokeWidth="1.2" strokeLinecap="round" />
          {/* Naranja / vitamina C */}
          <circle cx="44" cy="41" r="12" fill="#F97316" />
          <circle cx="44" cy="41" r="9.5" fill="#FDBA74" />
          <path d="M44 31.5V50.5M34.5 41H53.5M37.3 34.3L50.7 47.7M50.7 34.3L37.3 47.7" stroke="#FFF7ED" strokeWidth="1.2" />
          <circle cx="44" cy="41" r="2" fill="#FFF7ED" />
          <circle cx="20" cy="49" r="5" fill="#E2ECF5" stroke="#94A3B8" strokeWidth="1" />
        </svg>
      )

    case 'cuidado-personal':
      return (
        <svg {...common}>
          {/* Frasco dosificador */}
          <rect x="16" y="19" width="21" height="33" rx="5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.3" />
          <rect x="23" y="12" width="7" height="7" rx="1.5" fill="#0284C7" />
          <path d="M18 12H35L34 15H19L18 12Z" fill="#0A2540" />
          <rect x="19" y="29" width="15" height="14" rx="2.5" fill="#FFFFFF" />
          <path d="M26.5 32.5V39.5M23 36H30" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" />
          {/* Hoja botánica */}
          <path d="M41 37C41 25 50 18 52 17C53 26 49 36 41 42Z" fill="#10B981" opacity="0.88" />
          {/* Tarro crema */}
          <rect x="33" y="38" width="20" height="14" rx="3.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.3" />
          <rect x="32" y="34" width="22" height="5.5" rx="2" fill="#CBD5E1" />
          <rect x="37" y="43.5" width="12" height="2.4" rx="1.2" fill="#BAE6FD" />
        </svg>
      )

    case 'dermocosmetica':
      return (
        <svg {...common}>
          {/* Tarro hidratante */}
          <rect x="10" y="34" width="21" height="17" rx="4" fill="#FDE6DA" stroke="#EA580C" strokeWidth="1.1" opacity="0.9" />
          <rect x="9" y="29" width="23" height="6" rx="2.2" fill="#FFFFFF" stroke="#E2B9A7" strokeWidth="1.2" />
          <rect x="14" y="40.5" width="13" height="2.2" rx="1.1" fill="#FDBA74" />
          {/* Tubo protector solar */}
          <path d="M27 14H43L41 44H29L27 14Z" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="1.3" />
          <rect x="29.5" y="44" width="11" height="6" rx="1.5" fill="#F97316" />
          <rect x="28.5" y="23" width="13" height="12" rx="1.5" fill="#FFF7ED" />
          <circle cx="35" cy="27.5" r="3" fill="#F97316" />
          <rect x="30.5" y="32" width="9" height="1.8" rx="0.9" fill="#EA580C" opacity="0.65" />
          {/* Gotero serum */}
          <rect x="44" y="26" width="11" height="25" rx="3" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.2" />
          <rect x="47" y="19" width="5" height="7" rx="1.5" fill="#0A2540" />
          <circle cx="49.5" cy="17.5" r="2.8" fill="#0284C7" />
        </svg>
      )

    case 'mama-y-bebe':
      return (
        <svg {...common}>
          {/* Biberón */}
          <rect x="16" y="22" width="18" height="30" rx="5" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.4" />
          <rect x="17" y="31" width="16" height="20" rx="4" fill="#FEF3C7" opacity="0.9" />
          <rect x="15" y="17" width="20" height="6" rx="2.5" fill="#0284C7" />
          <path d="M21 17C21 11.5 23 10 25 10C27 10 29 11.5 29 17H21Z" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
          <path d="M19 30H23M19 35H22M19 40H23" stroke="#64748B" strokeWidth="1.2" strokeLinecap="round" />
          {/* Pañal plegado */}
          <path
            d="M36 33H54C55 33 56 34 56 35V43C56 49 51 53 45 53C39 53 34 49 34 43V35C34 34 35 33 36 33Z"
            fill="#E0F2FE"
            stroke="#0284C7"
            strokeWidth="1.3"
          />
          <path d="M36 38H54" stroke="#0284C7" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
          <rect x="34" y="36" width="5" height="4" rx="1.5" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1" />
          <rect x="51" y="36" width="5" height="4" rx="1.5" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1" />
          {/* Chupón */}
          <circle cx="44" cy="21" r="6" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.2" />
          <circle cx="44" cy="21" r="2.6" fill="#0284C7" />
        </svg>
      )

    case 'primeros-auxilios':
      return (
        <svg {...common}>
          {/* Maletín de botiquín */}
          <rect x="23" y="13" width="18" height="8" rx="3" stroke="#0A2540" strokeWidth="2.4" fill="none" />
          <rect x="10" y="19" width="38" height="31" rx="6" fill="#DC2626" />
          <rect x="10" y="19" width="38" height="8" rx="5" fill="#EF4444" />
          <path d="M29 27V41M22 34H36" stroke="#FFFFFF" strokeWidth="4.6" strokeLinecap="round" />
          {/* Rollo de venda */}
          <rect x="36" y="36" width="18" height="15" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.3" />
          <ellipse cx="45" cy="36" rx="9" ry="3.5" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.1" />
          <ellipse cx="45" cy="36" rx="3.4" ry="1.3" fill="#94A3B8" />
        </svg>
      )

    case 'equipos-medicos':
      return (
        <svg {...common}>
          {/* Tensiómetro digital */}
          <rect x="10" y="21" width="22" height="28" rx="4" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.4" />
          <rect x="13" y="25" width="16" height="13" rx="2" fill="#0A2540" />
          <rect x="15.5" y="28.5" width="7.5" height="2.4" rx="1" fill="#38BDF8" />
          <rect x="15.5" y="33" width="5.5" height="2" rx="1" fill="#7DD3FC" />
          <circle cx="21" cy="43.5" r="2.6" fill="#0284C7" />
          {/* Termómetro */}
          <g transform="rotate(34 38 30)">
            <rect x="34" y="11" width="8" height="31" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.4" />
            <rect x="36.3" y="19" width="3.4" height="16" rx="1.7" fill="#0284C7" opacity="0.25" />
            <circle cx="38" cy="38" r="2.2" fill="#0284C7" />
          </g>
          {/* Estetoscopio */}
          <path d="M40 48C48 48 53 43 53 35V28" stroke="#0A2540" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="53" cy="24" r="5" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.4" />
          <circle cx="53" cy="24" r="2" fill="#0284C7" />
        </svg>
      )

    case 'nutricion':
      return (
        <svg {...common}>
          {/* Envase proteína */}
          <rect x="12" y="18" width="25" height="34" rx="5" fill="#0A2540" />
          <rect x="11" y="12" width="27" height="7" rx="2.5" fill="#334155" />
          <rect x="12" y="28" width="25" height="14" fill="#0284C7" />
          <rect x="16" y="32" width="13" height="2.4" rx="1.2" fill="#FFFFFF" />
          <rect x="16" y="36.5" width="17" height="2" rx="1" fill="#BAE6FD" />
          {/* Shaker */}
          <path d="M39 20H54L52 50H41L39 20Z" fill="#E2ECF5" stroke="#64748B" strokeWidth="1.3" />
          <rect x="38" y="15" width="17" height="5.5" rx="2" fill="#0284C7" />
          <rect x="40.5" y="31" width="12" height="17" rx="2" fill="#92400E" opacity="0.6" />
          {/* Barra energética */}
          <g transform="rotate(-14 48 47)">
            <rect x="35" y="44" width="21" height="8" rx="2.5" fill="#F97316" />
            <rect x="39" y="46.8" width="13" height="2.4" rx="1" fill="#FFF7ED" />
          </g>
        </svg>
      )

    case 'cuidado-bucal':
      return (
        <svg {...common}>
          {/* Pasta dental */}
          <path d="M12 15H28L26 45H14L12 15Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.3" />
          <rect x="15" y="45" width="10" height="5.5" rx="1.5" fill="#0284C7" />
          <rect x="13" y="23" width="14" height="11" fill="#E0F2FE" />
          <rect x="15.5" y="26.5" width="9" height="2.4" rx="1.2" fill="#0284C7" />
          {/* Cepillo dental */}
          <g transform="rotate(-10 34 32)">
            <rect x="31" y="12" width="4.5" height="39" rx="2.2" fill="#0284C7" />
            <rect x="35.5" y="12.5" width="5" height="10" rx="1" fill="#E0F2FE" stroke="#94A3B8" strokeWidth="0.9" />
          </g>
          {/* Enjuague bucal */}
          <rect x="41" y="24" width="15" height="27" rx="4" fill="#A5F3FC" stroke="#0891B2" strokeWidth="1.3" />
          <rect x="44" y="17" width="9" height="7" rx="2" fill="#0A2540" />
          <rect x="42.5" y="33" width="12" height="10" rx="1.5" fill="#FFFFFF" />
          <rect x="45" y="36.5" width="7" height="2.2" rx="1" fill="#0891B2" />
        </svg>
      )

    case 'ofertas':
      return (
        <svg {...common}>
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
}
