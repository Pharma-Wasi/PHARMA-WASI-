import { Outlet } from 'react-router-dom'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { ScrollToTop } from '@/components/common/ScrollToTop'
import { PrescriptionModal } from '@/components/prescription/PrescriptionModal'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { TopBar } from './TopBar'
import { WhatsAppBanner } from './WhatsAppBanner'
import './MainLayout.css'

export function MainLayout() {
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>
      <ScrollToTop />
      <TopBar />
      <Navbar />
      <main id="main-content" className="app-shell__main">
        <Outlet />
      </main>
      <WhatsAppBanner />
      <Footer />
      <CartDrawer />
      <PrescriptionModal />
    </div>
  )
}
