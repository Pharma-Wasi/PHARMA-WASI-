import { APP_CONFIG } from '@/config/app.config'

export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  return `${APP_CONFIG.currencySymbol} ${safeAmount.toFixed(2)}`
}

export function getDiscountPercentage(
  price: number,
  originalPrice?: number,
): number | null {
  if (!originalPrice || originalPrice <= price || originalPrice <= 0) {
    return null
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100)
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}
