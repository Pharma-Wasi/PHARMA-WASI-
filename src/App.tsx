import { RouterProvider } from 'react-router-dom'
import { CartProvider } from '@/context/CartContext'
import { PrescriptionModalProvider } from '@/context/PrescriptionModalContext'
import { appRouter } from '@/router'

export default function App() {
  return (
    <CartProvider>
      <PrescriptionModalProvider>
        <RouterProvider router={appRouter} />
      </PrescriptionModalProvider>
    </CartProvider>
  )
}
