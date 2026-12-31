/**
 * Constantes centralizadas de fácil edición para Pharma-Wasi (Sacaba y Cochabamba, Bolivia).
 * Cambia `WHATSAPP_NUMBER` o `STORE_HOURS` aquí (o vía variables de entorno VITE_*)
 * y se actualizarán automáticamente en toda la aplicación.
 */
export const WHATSAPP_NUMBER =
  import.meta.env.VITE_WHATSAPP_NUMBER?.trim() || '59176913202'

export const WHATSAPP_DISPLAY = '+591 76913202'

export const STORE_HOURS =
  import.meta.env.VITE_STORE_HOURS?.trim() ||
  'Horario: Lun a Dom 07:00 - 22:00 | Sacaba, Cochabamba'

export const COPYRIGHT_TEXT =
  '© 2026 Pharma-Wasi. Todos los derechos reservados.'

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
  cartStorageKey: 'pharma-wasi:cart:v2',
  whatsappNumber: WHATSAPP_NUMBER,
  whatsappDisplay: WHATSAPP_DISPLAY,
  copyright: COPYRIGHT_TEXT,
  contact: {
    phone: WHATSAPP_DISPLAY,
    whatsapp: WHATSAPP_DISPLAY,
    email: 'pharma.wasi.oficial@gmail.com',
    address:
      'Av. Villazón Km 7 1/2, frente al Surtidor Q.K., esq. Calle Asunción, Sacaba, Cochabamba, Bolivia',
    shortAddress: 'Av. Villazón Km 7 1/2, Sacaba',
    mapsUrl: 'https://maps.app.goo.gl/JP2MVp6nZyNMqK9G6',
    city: 'Sacaba, Cochabamba',
    country: 'Bolivia',
    hours: STORE_HOURS,
  },
  social: {
    facebook: {
      label: 'Pharma-Wasi',
      url: 'https://www.facebook.com/profile.php?id=61575064080831',
    },
    tiktok: {
      label: '@pharmawasi',
      url: 'https://www.tiktok.com/@pharmawasi',
    },
  },
} as const

export type AppConfig = typeof APP_CONFIG
