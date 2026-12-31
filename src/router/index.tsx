import { lazy, Suspense } from 'react'
import type { ComponentType } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { PageLoader } from '@/components/common/PageLoader'
import { MainLayout } from '@/components/layout/MainLayout'

function lazyRoute(loader: () => Promise<{ default: ComponentType }>) {
  const Page = lazy(loader)
  return (
    <Suspense fallback={<PageLoader />}>
      <Page />
    </Suspense>
  )
}

export const appRouter = createBrowserRouter([
  {
    path: '/admin',
    element: lazyRoute(() => import('@/pages/AdminPage')),
  },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: lazyRoute(() => import('@/pages/HomePage')) },
      {
        path: 'categorias',
        element: lazyRoute(() => import('@/pages/CategoriesPage')),
      },
      { path: 'catalogo', element: lazyRoute(() => import('@/pages/CatalogPage')) },
      {
        path: 'producto/:slug',
        element: lazyRoute(() => import('@/pages/ProductDetailPage')),
      },
      { path: 'carrito', element: lazyRoute(() => import('@/pages/CartPage')) },
      { path: 'nosotros', element: lazyRoute(() => import('@/pages/AboutPage')) },
      {
        path: 'contacto',
        element: lazyRoute(() => import('@/pages/ContactPage')),
      },
      { path: '*', element: lazyRoute(() => import('@/pages/NotFoundPage')) },
    ],
  },
])
