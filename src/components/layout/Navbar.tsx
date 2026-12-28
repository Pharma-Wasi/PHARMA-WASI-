import { useState } from 'react'
import type { FormEvent } from 'react'
import { Menu, Search, ShoppingBag, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { BrandLogo } from '@/components/common/BrandLogo'
import { useCart } from '@/hooks/useCart'
import './Navbar.css'

const NAV_LINKS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/catalogo', label: 'Catálogo', end: false },
  { to: '/nosotros', label: 'Nosotros', end: false },
  { to: '/carrito', label: 'Carrito', end: false },
] as const

export function Navbar() {
  const { summary, openDrawer } = useCart()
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
          <BrandLogo compact />
        </Link>

        <nav className="navbar__nav" aria-label="Navegación principal">
          <ul className="navbar__links">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <form
          className="navbar__search"
          role="search"
          onSubmit={handleSearchSubmit}
          aria-label="Buscar medicamentos o productos"
        >
          <Search className="navbar__search-icon" size={16} aria-hidden="true" />
          <input
            id="navbar-search-input"
            type="search"
            className="navbar__search-input"
            placeholder="Buscar medicamento o activo"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            aria-label="Buscar medicamento o principio activo"
          />
        </form>

        <div className="navbar__actions">
          <button
            type="button"
            id="navbar-cart-btn"
            className="navbar__cart-btn"
            onClick={openDrawer}
            aria-label={`Abrir carrito (${summary.itemCount} ${
              summary.itemCount === 1 ? 'producto' : 'productos'
            })`}
          >
            <ShoppingBag size={19} aria-hidden="true" />
            <span className="navbar__cart-text">Carrito</span>
            {summary.itemCount > 0 && (
              <span className="navbar__cart-badge" aria-hidden="true">
                {summary.itemCount}
              </span>
            )}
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
                placeholder="Buscar medicamento…"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                aria-label="Buscar medicamento"
              />
            </form>
            <nav aria-label="Navegación móvil">
              <ul className="navbar__mobile-links">
                {NAV_LINKS.map((link) => (
                  <li key={link.to}>
                    <NavLink
                      to={link.to}
                      end={link.end}
                      onClick={closeMobileMenu}
                      className={({ isActive }) =>
                        `navbar__mobile-link ${
                          isActive ? 'navbar__mobile-link--active' : ''
                        }`
                      }
                    >
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
