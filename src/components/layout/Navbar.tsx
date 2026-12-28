import { useState } from 'react'
import type { FormEvent } from 'react'
import { FileUp, Menu, Search, ShoppingCart, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { BrandLogo } from '@/components/common/BrandLogo'
import { useCart } from '@/hooks/useCart'
import { usePrescriptionModal } from '@/hooks/usePrescriptionModal'
import { formatCurrency } from '@/utils/format'
import './Navbar.css'

const NAV_LINKS = [
  { to: '/catalogo?categoria=medicamentos', label: 'Medicamentos' },
  { to: '/catalogo?categoria=vitaminas', label: 'Vitaminas y Defensas' },
  { to: '/catalogo?categoria=cuidado-personal', label: 'Cuidado Personal' },
  { to: '/catalogo?categoria=mama-y-bebe', label: 'Mamá y Bebé' },
  { to: '/catalogo?filtro=ofertas', label: 'Ofertas del Mes' },
] as const

export function Navbar() {
  const { summary, openDrawer } = useCart()
  const { openModal } = usePrescriptionModal()
  const navigate = useNavigate()
  const [searchValue, setSearchValue] = useState('')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = searchValue.trim()
    setIsMobileMenuOpen(false)
    if (trimmed) {
      navigate(`/catalogo?q=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/catalogo')
    }
  }

  function handleOpenPrescription() {
    setIsMobileMenuOpen(false)
    openModal()
  }

  function closeMobileMenu() {
    setIsMobileMenuOpen(false)
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link
          to="/"
          id="navbar-brand-link"
          className="navbar__brand"
          aria-label="Pharma-Wasi — Ir al inicio"
          onClick={closeMobileMenu}
        >
          <BrandLogo size="md" />
        </Link>

        <nav className="navbar__nav" aria-label="Navegación principal">
          <ul className="navbar__links">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} className="navbar__link">
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar__right">
          <form
            className="navbar__search"
            role="search"
            onSubmit={handleSearchSubmit}
            aria-label="Buscar medicamentos o síntomas"
          >
            <Search className="navbar__search-icon" size={15} aria-hidden="true" />
            <input
              id="navbar-search-input"
              type="search"
              className="navbar__search-input"
              placeholder="Buscar medicamentos, síntomas..."
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              aria-label="Buscar medicamentos, síntomas"
            />
          </form>

          <button
            type="button"
            id="navbar-upload-rx-btn"
            className="btn btn-primary btn-sm navbar__rx-btn"
            onClick={handleOpenPrescription}
          >
            <FileUp size={15} aria-hidden="true" />
            Subir Receta
          </button>

          <button
            type="button"
            id="navbar-cart-btn"
            className="navbar__cart-btn"
            onClick={openDrawer}
            aria-label={`Abrir carrito: ${formatCurrency(summary.subtotal)} (${summary.itemCount} productos)`}
          >
            <ShoppingCart size={18} aria-hidden="true" />
            <span className="navbar__cart-label">
              {formatCurrency(summary.subtotal)} ({summary.itemCount})
            </span>
          </button>

          <button
            type="button"
            id="navbar-mobile-toggle"
            className="navbar__mobile-toggle"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="navbar-mobile-panel"
            aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {isMobileMenuOpen ? (
              <X size={21} aria-hidden="true" />
            ) : (
              <Menu size={21} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div id="navbar-mobile-panel" className="navbar__mobile-panel">
          <div className="container navbar__mobile-inner">
            <form
              className="navbar__mobile-search"
              role="search"
              onSubmit={handleSearchSubmit}
            >
              <Search className="navbar__search-icon" size={16} aria-hidden="true" />
              <input
                id="navbar-mobile-search-input"
                type="search"
                className="navbar__search-input"
                placeholder="Buscar medicamentos, síntomas..."
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                aria-label="Buscar medicamentos"
              />
            </form>

            <nav aria-label="Navegación móvil">
              <ul className="navbar__mobile-links">
                {NAV_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      onClick={closeMobileMenu}
                      className="navbar__mobile-link"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/nosotros"
                    onClick={closeMobileMenu}
                    className="navbar__mobile-link"
                  >
                    Nosotros
                  </Link>
                </li>
                <li>
                  <Link
                    to="/carrito"
                    onClick={closeMobileMenu}
                    className="navbar__mobile-link"
                  >
                    Mi Carrito ({formatCurrency(summary.subtotal)})
                  </Link>
                </li>
              </ul>
            </nav>

            <button
              type="button"
              id="navbar-mobile-upload-rx-btn"
              className="btn btn-primary btn-block"
              onClick={handleOpenPrescription}
            >
              <FileUp size={16} aria-hidden="true" />
              Subir Receta
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
