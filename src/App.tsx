import { RouterProvider } from 'react-router-dom'
import { CartProvider } from '@/context/CartContext'
import { appRouter } from '@/router'

export default function App() {
  return (
    <CartProvider>
      <RouterProvider router={appRouter} />
    </CartProvider>
  )
}
