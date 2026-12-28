import { createContext } from 'react'
import type { CartItem, CartSummary, Product } from '@/types'

export interface CartContextValue {
  items: CartItem[]
  isDrawerOpen: boolean
  summary: CartSummary
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  openDrawer: () => void
  closeDrawer: () => void
  getItemQuantity: (productId: string) => number
}

export const CartContext = createContext<CartContextValue | null>(null)
