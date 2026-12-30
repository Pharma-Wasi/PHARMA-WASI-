import { Outlet } from 'react-router-dom'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { FloatingWhatsAppButton } from '@/components/common/FloatingWhatsAppButton'
import { ScrollToTop } from '@/components/common/ScrollToTop'
import { PrescriptionModal } from '@/components/prescription/PrescriptionModal'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import './MainLayout.css'

export function MainLayout() {
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>
      <ScrollToTop />
      <Navbar />
      <main id="main-content" className="app-shell__main">
        <Outlet />
      </main>
      <Footer />
      <FloatingWhatsAppButton />
      <CartDrawer />
      <PrescriptionModal />
    </div>
  )
}
