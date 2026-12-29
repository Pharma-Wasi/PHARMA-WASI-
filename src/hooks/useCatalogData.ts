import { useCallback, useEffect, useState } from 'react'
import {
  clearCatalogCache,
  getAllProducts,
  getCategories,
} from '@/services/product.service'
import type { CategoryInfo, Product } from '@/types'

interface CatalogDataState {
  products: Product[]
  categories: CategoryInfo[]
  isLoading: boolean
  reload: () => void
}

export function useCatalogData(): CatalogDataState {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<CategoryInfo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [reloadTick, setReloadTick] = useState(0)

  const reload = useCallback(() => {
    clearCatalogCache()
    setIsLoading(true)
    setReloadTick((prev) => prev + 1)
  }, [])

  useEffect(() => {
    let active = true

    Promise.all([getAllProducts(), getCategories()])
      .then(([nextProducts, nextCategories]) => {
        if (!active) return
        setProducts(nextProducts)
        setCategories(nextCategories)
      })
      .catch(() => {
        if (!active) return
        setProducts([])
        setCategories([])
      })
      .finally(() => {
        if (!active) return
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [reloadTick])

  return {
    products,
    categories,
    isLoading,
    reload,
  }
}
