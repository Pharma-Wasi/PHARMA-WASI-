import type { Product } from './product.types'

export interface CartItem {
  product: Product
  quantity: number
}

export interface CartState {
  items: CartItem[]
  isDrawerOpen: boolean
}

export interface CartSummary {
  itemCount: number
  subtotal: number
  shippingCost: number
  total: number
  freeShippingRemaining: number
  freeShippingProgress: number
  hasPrescriptionItems: boolean
}

export type CartAction =
  | { type: 'ADD_ITEM'; payload: { product: Product; quantity?: number } }
  | { type: 'REMOVE_ITEM'; payload: { productId: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { productId: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_DRAWER_OPEN'; payload: boolean }
