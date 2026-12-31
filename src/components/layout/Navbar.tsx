import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Menu, Search, ShoppingCart, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { BrandLogo } from '@/components/common/BrandLogo'
import { UiIcon3D } from '@/components/common/UiIcon3D'
import { useCart } from '@/hooks/useCart'
import { formatCurrency } from '@/utils/format'
import {
  buildGeneralInquiryUrl,
  buildPrescriptionWhatsAppUrl,
} from '@/utils/whatsapp'
import './Navbar.css'

export function Navbar() {
  const { summary, openDrawer } = useCart()
  const navigate = useNavigate()
  const [searchValue, setSearchValue] = useState('')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const searchWrapRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const whatsappOrderUrl = buildGeneralInquiryUrl('un pedido rápido')
  const prescriptionWhatsAppUrl = buildPrescriptionWhatsAppUrl()

  useEffect(() => {
    if (!isSearchOpen) return

    searchInputRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsSearchOpen(false)
      }
    }

    function handlePointerDown(event: MouseEvent) {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handlePointerDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handlePointerDown)
    }
  }, [isSearchOpen])

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = searchValue.trim()
    setIsMobileMenuOpen(false)
    setIsSearchOpen(false)
    if (trimmed) {
      navigate(`/catalogo?q=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/catalogo')
    }
  }

  function handleContactClick() {
    setIsMobileMenuOpen(false)
    setIsSearchOpen(false)
    const footer = document.getElementById('contacto')
    if (footer) {
      footer.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  function closeMenus() {
    setIsMobileMenuOpen(false)
    setIsSearchOpen(false)
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link
          to="/"
          id="navbar-brand-link"
          className="navbar__brand"
          aria-label="Pharma-Wasi — Ir al inicio"
          onClick={closeMenus}
        >
          <BrandLogo size="md" />
        </Link>

        <nav className="navbar__nav" aria-label="Navegación principal">
          <ul className="navbar__links">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                }
              >
                Inicio
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/categorias"
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                }
              >
                Categorías
              </NavLink>
            </li>
            <li>
              <a
                href={whatsappOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="navbar__link"
              >
                Pedidos WhatsApp
              </a>
            </li>
            <li>
              <NavLink
                to="/catalogo"
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                }
              >
                Productos
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/nosotros"
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                }
              >
                Sobre Nosotros
              </NavLink>
            </li>
            <li>
              <a
                href="#contacto"
                className="navbar__link"
                onClick={(event) => {
                  event.preventDefault()
                  handleContactClick()
                }}
              >
                Contacto
              </a>
            </li>
          </ul>
        </nav>

        <div className="navbar__right">
          <div className="navbar__search-wrap" ref={searchWrapRef}>
            <button
              type="button"
              id="navbar-search-toggle"
              className="navbar__search-trigger"
              onClick={() => setIsSearchOpen((prev) => !prev)}
              aria-expanded={isSearchOpen}
              aria-controls="navbar-search-popover"
              aria-label="Buscar medicamentos"
            >
              <Search size={17} aria-hidden="true" />
            </button>

            {isSearchOpen && (
              <div
                id="navbar-search-popover"
                className="navbar__search-popover"
              >
                <form
                  className="navbar__search-form"
                  role="search"
                  onSubmit={handleSearchSubmit}
                  aria-label="Buscar medicamentos o productos"
                >
                  <Search
                    className="navbar__search-icon"
                    size={16}
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    id="navbar-search-input"
                    type="search"
                    className="navbar__search-input"
                    placeholder="Busca tu medicamento..."
                    value={searchValue}
                    onChange={(event) => setSearchValue(event.target.value)}
                    aria-label="Busca tu medicamento"
                  />
                  <button
                    type="submit"
                    id="navbar-search-submit"
                    className="btn btn-primary btn-sm navbar__search-submit"
                  >
                    Buscar
                  </button>
                </form>
              </div>
            )}
          </div>

          <button
            type="button"
            id="navbar-cart-btn"
            className="navbar__cart-btn"
            onClick={openDrawer}
            aria-label={`Abrir carrito: ${formatCurrency(summary.subtotal)} (${summary.itemCount} productos)`}
          >
            <ShoppingCart size={17} aria-hidden="true" />
            <span className="navbar__cart-label">
              {formatCurrency(summary.subtotal)} ({summary.itemCount})
            </span>
          </button>

          <a
            href={prescriptionWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            id="navbar-upload-rx-btn"
            className="btn btn-primary navbar__rx-btn"
            aria-label="Enviar receta por WhatsApp"
            title="Enviar receta por WhatsApp"
          >
            <UiIcon3D name="receta" size={22} variant="badge" eager />
            Enviar Receta
          </a>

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
              <Search
                className="navbar__search-icon"
                size={16}
                aria-hidden="true"
              />
              <input
                id="navbar-mobile-search-input"
                type="search"
                className="navbar__search-input navbar__search-input--mobile"
                placeholder="Busca tu medicamento..."
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                aria-label="Buscar medicamentos"
              />
              <button
                type="submit"
                className="btn btn-primary btn-sm navbar__mobile-search-btn"
              >
                Ir
              </button>
            </form>

            <nav aria-label="Navegación móvil">
              <ul className="navbar__mobile-links">
                <li>
                  <NavLink
                    to="/"
                    end
                    onClick={closeMenus}
                    className={({ isActive }) =>
                      `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
                    }
                  >
                    Inicio
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/categorias"
                    onClick={closeMenus}
                    className={({ isActive }) =>
                      `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
                    }
                  >
                    Categorías
                  </NavLink>
                </li>
                <li>
                  <a
                    href={whatsappOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={closeMenus}
                    className="navbar__mobile-link"
                  >
                    Pedidos WhatsApp
                  </a>
                </li>
                <li>
                  <NavLink
                    to="/catalogo"
                    onClick={closeMenus}
                    className={({ isActive }) =>
                      `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
                    }
                  >
                    Productos
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/nosotros"
                    onClick={closeMenus}
                    className={({ isActive }) =>
                      `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
                    }
                  >
                    Sobre Nosotros
                  </NavLink>
                </li>
                <li>
                  <a
                    href="#contacto"
                    onClick={(event) => {
                      event.preventDefault()
                      handleContactClick()
                    }}
                    className="navbar__mobile-link"
                  >
                    Contacto
                  </a>
                </li>
                <li>
                  <Link
                    to="/carrito"
                    onClick={closeMenus}
                    className="navbar__mobile-link"
                  >
                    Mi Carrito ({formatCurrency(summary.subtotal)})
                  </Link>
                </li>
              </ul>
            </nav>

            <a
              href={prescriptionWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              id="navbar-mobile-upload-rx-btn"
              className="btn btn-primary btn-block"
              onClick={closeMenus}
            >
              <UiIcon3D name="receta" size={22} variant="badge" />
              Enviar receta por WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
