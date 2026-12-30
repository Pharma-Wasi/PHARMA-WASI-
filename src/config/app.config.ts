function parsePositiveNumber(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback
  const parsed = Number(raw)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

/**
 * Constantes centralizadas de fácil edición para Pharma-Wasi (Cochabamba, Bolivia).
 * Cambia `WHATSAPP_NUMBER` o `STORE_HOURS` aquí (o vía variables de entorno VITE_*)
 * y se actualizarán automáticamente en toda la aplicación.
 */
export const WHATSAPP_NUMBER =
  import.meta.env.VITE_WHATSAPP_NUMBER?.trim() || '59176913202'

export const WHATSAPP_DISPLAY = '+591 76913202'

export const STORE_HOURS =
  import.meta.env.VITE_STORE_HOURS?.trim() ||
  'Turnos 24h Martes y Viernes • Lun a Dom 07:00 - 22:00'

export const APP_CONFIG = {
  name: import.meta.env.VITE_APP_NAME?.trim() || 'Pharma-Wasi',
  slogan:
    import.meta.env.VITE_APP_SLOGAN?.trim() ||
    'La salud de tu hogar es nuestra prioridad',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL?.trim() || '',
  catalogEndpoint:
    import.meta.env.VITE_CATALOG_API_URL?.trim() ||
    '/.netlify/functions/control-facilito',
  currencySymbol: import.meta.env.VITE_CURRENCY_SYMBOL?.trim() || 'Bs.',
  freeShippingThreshold: parsePositiveNumber(
    import.meta.env.VITE_FREE_SHIPPING_THRESHOLD,
    120,
  ),
  shippingCost: parsePositiveNumber(import.meta.env.VITE_SHIPPING_COST, 12),
  cartStorageKey: 'pharma-wasi:cart:v2',
  whatsappNumber: WHATSAPP_NUMBER,
  whatsappDisplay: WHATSAPP_DISPLAY,
  contact: {
    phone: WHATSAPP_DISPLAY,
    whatsapp: WHATSAPP_DISPLAY,
    email: 'pharma.wasi.oficial@gmail.com',
    address:
      'Av. Villazón Km 7 1/2, frente al Surtidor Q.K., esq. Calle Asunción, Sacaba, Cochabamba, Bolivia',
    shortAddress: 'Av. Villazón Km 7 1/2, Sacaba',
    city: 'Sacaba, Cochabamba',
    country: 'Bolivia',
    hours: STORE_HOURS,
  },
  social: {
    facebook: {
      label: 'Pharma-Wasi',
      url: 'https://www.facebook.com/Pharma-Wasi',
    },
    tiktok: {
      label: 'Pharma-wasi',
      url: 'https://www.tiktok.com/@Pharma-wasi',
    },
  },
} as const

export type AppConfig = typeof APP_CONFIG
