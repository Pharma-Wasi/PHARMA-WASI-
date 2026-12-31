import type { Product } from '@/types'

export type StockStatus = 'in' | 'low' | 'out'

export interface ProductStockInfo {
  status: StockStatus
  count: number
  tracksInventory: boolean
  isOutOfStock: boolean
  cardLabel: string
  detailLabel: string
}

export function getProductStockInfo(
  product: Pick<Product, 'stock' | 'trackInventory'>,
): ProductStockInfo {
  const tracksInventory = product.trackInventory !== false
  const count = Number.isFinite(product.stock)
    ? Math.max(0, Math.floor(product.stock))
    : 0

  if (tracksInventory && count <= 0) {
    return {
      status: 'out',
      count: 0,
      tracksInventory,
      isOutOfStock: true,
      cardLabel: 'Stock: 0',
      detailLabel: 'Agotado',
    }
  }

  if (count > 0) {
    return {
      status: count <= 5 ? 'low' : 'in',
      count,
      tracksInventory,
      isOutOfStock: false,
      cardLabel: `Stock: ${count}`,
      detailLabel:
        count === 1
          ? 'Stock: 1 unidad disponible'
          : `Stock: ${count} unidades disponibles`,
    }
  }

  return {
    status: 'in',
    count: 0,
    tracksInventory: false,
    isOutOfStock: false,
    cardLabel: 'Disponible',
    detailLabel: 'Disponible',
  }
}
