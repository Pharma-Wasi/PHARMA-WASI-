function parsePositiveNumber(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback
  const parsed = Number(raw)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

export const APP_CONFIG = {
  name: import.meta.env.VITE_APP_NAME?.trim() || 'Pharma-Wasi',
  slogan:
    import.meta.env.VITE_APP_SLOGAN?.trim() ||
    'La salud de tu hogar es nuestra prioridad',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL?.trim() || '',
  currencySymbol: import.meta.env.VITE_CURRENCY_SYMBOL?.trim() || 'Bs.',
  freeShippingThreshold: parsePositiveNumber(
    import.meta.env.VITE_FREE_SHIPPING_THRESHOLD,
    150,
  ),
  shippingCost: parsePositiveNumber(import.meta.env.VITE_SHIPPING_COST, 15),
  cartStorageKey: 'pharma-wasi:cart:v1',
  contact: {
    phone: '+591 2 245 8190',
    whatsapp: '+591 712 45 890',
    email: 'atencion@pharma-wasi.bo',
    address: 'Av. 6 de Agosto 2418, Sopocachi, La Paz',
    hours: 'Lunes a Domingo · 08:00 a 22:00',
  },
} as const

export type AppConfig = typeof APP_CONFIG
