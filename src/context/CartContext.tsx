import { useCallback, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import { APP_CONFIG } from '@/config/app.config'
import type { CartAction, CartItem, CartState, CartSummary, Product } from '@/types'
import { CartContext } from './cartContextInstance'

function isValidCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<CartItem>
  if (typeof candidate.quantity !== 'number' || candidate.quantity <= 0) return false
  if (!candidate.product || typeof candidate.product !== 'object') return false
  const product = candidate.product as Partial<Product>
  return (
    typeof product.id === 'string' &&
    typeof product.slug === 'string' &&
    typeof product.name === 'string' &&
    typeof product.price === 'number' &&
    typeof product.stock === 'number' &&
    typeof product.image === 'string'
  )
}

function loadInitialItems(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(APP_CONFIG.cartStorageKey)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(isValidCartItem)
      .map((item) => ({
        product: item.product,
        quantity: Math.min(Math.max(1, Math.floor(item.quantity)), item.product.stock),
      }))
      .filter((item) => item.quantity > 0)
  } catch {
    return []
  }
}

function createInitialState(): CartState {
  return {
    items: loadInitialItems(),
    isDrawerOpen: false,
  }
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product, quantity = 1 } = action.payload
      if (product.stock <= 0 || quantity <= 0) return state
      const existing = state.items.find((item) => item.product.id === product.id)
      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, product.stock)
        return {
          ...state,
          items: state.items.map((item) =>
            item.product.id === product.id ? { ...item, quantity: nextQty } : item,
          ),
        }
      }
      return {
        ...state,
        items: [
          ...state.items,
          { product, quantity: Math.min(quantity, product.stock) },
        ],
      }
    }

    case 'REMOVE_ITEM': {
      return {
        ...state,
        items: state.items.filter((item) => item.product.id !== action.payload.productId),
      }
    }

    case 'UPDATE_QUANTITY': {
      const { productId, quantity } = action.payload
      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.product.id !== productId),
        }
      }
      return {
        ...state,
        items: state.items.map((item) =>
          item.product.id === productId
            ? {
                ...item,
                quantity: Math.min(Math.floor(quantity), item.product.stock),
              }
            : item,
        ),
      }
    }

    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
      }

    case 'SET_DRAWER_OPEN':
      return {
        ...state,
        isDrawerOpen: action.payload,
      }

    default:
      return state
  }
}

function computeSummary(items: CartItem[]): CartSummary {
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0)
  const subtotal = items.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0,
  )
  const threshold = APP_CONFIG.freeShippingThreshold
  const qualifiesForFreeShipping = subtotal >= threshold || itemCount === 0
  const shippingCost = qualifiesForFreeShipping ? 0 : APP_CONFIG.shippingCost
  const freeShippingRemaining = Math.max(0, threshold - subtotal)
  const freeShippingProgress =
    threshold > 0 ? Math.min(100, Math.round((subtotal / threshold) * 100)) : 100
  const hasPrescriptionItems = items.some((item) => item.product.requiresPrescription)

  return {
    itemCount,
    subtotal,
    shippingCost,
    total: subtotal + shippingCost,
    freeShippingRemaining,
    freeShippingProgress,
    hasPrescriptionItems,
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, createInitialState)

  useEffect(() => {
    try {
      window.localStorage.setItem(
        APP_CONFIG.cartStorageKey,
        JSON.stringify(state.items),
      )
    } catch {
      // Silenciar si el almacenamiento local no está disponible o alcanzó cuota
    }
  }, [state.items])

  const addItem = useCallback((product: Product, quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', payload: { product, quantity } })
  }, [])

  const removeItem = useCallback((productId: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { productId } })
  }, [])

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, quantity } })
  }, [])

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' })
  }, [])

  const openDrawer = useCallback(() => {
    dispatch({ type: 'SET_DRAWER_OPEN', payload: true })
  }, [])

  const closeDrawer = useCallback(() => {
    dispatch({ type: 'SET_DRAWER_OPEN', payload: false })
  }, [])

  const getItemQuantity = useCallback(
    (productId: string) =>
      state.items.find((item) => item.product.id === productId)?.quantity ?? 0,
    [state.items],
  )

  const summary = useMemo(() => computeSummary(state.items), [state.items])

  const value = useMemo(
    () => ({
      items: state.items,
      isDrawerOpen: state.isDrawerOpen,
      summary,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      openDrawer,
      closeDrawer,
      getItemQuantity,
    }),
    [
      state.items,
      state.isDrawerOpen,
      summary,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      openDrawer,
      closeDrawer,
      getItemQuantity,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
