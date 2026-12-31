import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ExternalLink,
  Eye,
  EyeOff,
  Info,
  Lock,
  LogOut,
  PackageCheck,
  Sparkles,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AdminCatalogTab } from '@/components/admin/AdminCatalogTab'
import type { AdminSaveStatus } from '@/components/admin/AdminCatalogTab'
import { BrandLogo } from '@/components/common/BrandLogo'
import {
  countPendingControlChanges,
  createDefaultCatalogControls,
} from '@/config/catalogControls'
import type { CatalogControlsFile } from '@/config/catalogControls'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import {
  getAdminControls,
  getAdminSession,
  loginAdmin,
  logoutAdmin,
  saveAdminControls,
} from '@/services/admin.service'
import { getAdminFullCatalog } from '@/services/product.service'
import type { Product } from '@/types'
import './AdminPage.css'

type AdminTabId = 'catalog'

const ADMIN_TABS: ReadonlyArray<{
  id: AdminTabId
  label: string
  icon: 'catalog'
}> = [{ id: 'catalog', label: 'Control de Catálogo', icon: 'catalog' }]

const NOTICE_STORAGE_KEY = 'pharma_wasi_admin_notice_dismissed'

function readInitialNoticeDismissed(): boolean {
  try {
    return window.localStorage.getItem(NOTICE_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export default function AdminPage() {
  useDocumentMeta({
    title: 'Panel Administrador',
    description: 'Panel interno de administración de Pharma-Wasi.',
  })

  const [checkingSession, setCheckingSession] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [adminUsername, setAdminUsername] = useState<string>('')
  const [noticeDismissed, setNoticeDismissed] = useState<boolean>(
    readInitialNoticeDismissed,
  )

  const [usernameInput, setUsernameInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState<AdminTabId>('catalog')
  const [products, setProducts] = useState<Product[]>([])
  const [savedControls, setSavedControls] = useState<CatalogControlsFile>(() =>
    createDefaultCatalogControls(),
  )
  const [draftControls, setDraftControls] = useState<CatalogControlsFile>(() =>
    createDefaultCatalogControls(),
  )
  const [controlsSha, setControlsSha] = useState<string | null>(null)
  const [isLoadingData, setIsLoadingData] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState<AdminSaveStatus>({ kind: 'idle' })

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => {
      document.head.removeChild(meta)
    }
  }, [])

  const applyLoadedData = useCallback(
    (
      catalogResult: Product[],
      controlsResult: Awaited<ReturnType<typeof getAdminControls>>,
    ) => {
      setProducts(catalogResult)

      if (controlsResult.ok && controlsResult.controls) {
        setSavedControls(controlsResult.controls)
        setDraftControls(controlsResult.controls)
        setControlsSha(controlsResult.sha ?? null)
      } else if (controlsResult.status === 401) {
        setAuthenticated(false)
        setAdminUsername('')
      } else {
        setSaveStatus({
          kind: 'error',
          message:
            controlsResult.error ??
            'No se pudieron cargar los controles desde GitHub.',
        })
      }

      setIsLoadingData(false)
    },
    [],
  )

  const loadWorkspaceData = useCallback(async () => {
    setIsLoadingData(true)
    setSaveStatus({ kind: 'idle' })

    const [catalogResult, controlsResult] = await Promise.all([
      getAdminFullCatalog(),
      getAdminControls(),
    ])
    applyLoadedData(catalogResult, controlsResult)
  }, [applyLoadedData])

  useEffect(() => {
    let active = true

    async function checkSession() {
      const session = await getAdminSession()
      if (!active) return

      if (session.authenticated) {
        setAuthenticated(true)
        setAdminUsername(session.username ?? 'admin')
      } else {
        setAuthenticated(false)
      }
      setCheckingSession(false)
    }

    void checkSession()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!authenticated) return
    let active = true

    void Promise.all([getAdminFullCatalog(), getAdminControls()]).then(
      ([catalogResult, controlsResult]) => {
        if (!active) return
        applyLoadedData(catalogResult, controlsResult)
      },
    )

    return () => {
      active = false
    }
  }, [authenticated, applyLoadedData])

  const pendingChanges = useMemo(
    () => countPendingControlChanges(savedControls, draftControls),
    [savedControls, draftControls],
  )

  useEffect(() => {
    if (!authenticated || pendingChanges.total === 0) return

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [authenticated, pendingChanges.total])

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!usernameInput.trim() || !passwordInput) return

    setIsLoggingIn(true)
    setLoginError(null)
    const result = await loginAdmin(usernameInput.trim(), passwordInput)
    setIsLoggingIn(false)

    if (!result.authenticated) {
      setLoginError(result.error ?? 'Usuario o contraseña incorrectos.')
      return
    }

    setIsLoadingData(true)
    setSaveStatus({ kind: 'idle' })
    setAuthenticated(true)
    setAdminUsername(result.username ?? usernameInput.trim())
    setPasswordInput('')
  }

  async function handleLogout() {
    if (pendingChanges.total > 0) {
      const confirmed = window.confirm(
        'Tienes cambios sin publicar. ¿Seguro que deseas cerrar sesión y descartarlos?',
      )
      if (!confirmed) return
    }
    await logoutAdmin()
    setAuthenticated(false)
    setAdminUsername('')
    setSaveStatus({ kind: 'idle' })
  }

  function handleDiscardChanges() {
    setDraftControls(savedControls)
    setSaveStatus({ kind: 'idle' })
  }

  async function handleSaveAndPublish() {
    setIsSaving(true)
    setSaveStatus({ kind: 'idle' })

    const result = await saveAdminControls(draftControls, controlsSha)
    setIsSaving(false)

    if (!result.ok || !result.controls) {
      if (result.status === 401) {
        setAuthenticated(false)
        setLoginError('Tu sesión expiró. Vuelve a iniciar sesión.')
        return
      }
      setSaveStatus({
        kind: result.conflict ? 'conflict' : 'error',
        message:
          result.error ??
          'No se pudieron publicar los cambios en GitHub. Intenta nuevamente.',
      })
      return
    }

    setSavedControls(result.controls)
    setDraftControls(result.controls)
    setControlsSha(result.sha ?? null)
    setSaveStatus({
      kind: 'success',
      message:
        'Guardado en GitHub correctamente. Vercel actualizará la tienda pública automáticamente en ~1 minuto.',
      commitSha: result.commitSha ?? null,
    })
  }

  if (checkingSession) {
    return (
      <div className="admin-shell admin-shell--centered">
        <div className="admin-login-card" role="status">
          <BrandLogo size="md" />
          <p className="admin-login-card__subtitle">
            Verificando sesión segura…
          </p>
        </div>
      </div>
    )
  }

  if (!authenticated) {
    return (
      <div className="admin-shell admin-shell--centered">
        <main className="admin-login-card">
          <div className="admin-login-card__brand">
            <BrandLogo size="md" />
            <span className="admin-role-badge">
              <Lock size={12} aria-hidden="true" />
              Panel Administrador
            </span>
          </div>

          <h1 className="admin-login-card__title">Iniciar sesión</h1>
          <p className="admin-login-card__subtitle">
            Acceso privado para gestionar el catálogo web de Pharma-Wasi.
          </p>

          {loginError && (
            <div className="admin-login-error" role="alert">
              {loginError}
            </div>
          )}

          <form className="admin-login-form" onSubmit={handleLoginSubmit}>
            <div className="admin-field">
              <label htmlFor="admin-username" className="admin-field__label">
                Usuario
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                className="admin-field__input"
                placeholder="Tu usuario administrador"
                value={usernameInput}
                onChange={(event) => setUsernameInput(event.target.value)}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="admin-password" className="admin-field__label">
                Contraseña
              </label>
              <div className="admin-password-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  className="admin-field__input admin-field__input--password"
                  placeholder="Tu contraseña"
                  value={passwordInput}
                  onChange={(event) => setPasswordInput(event.target.value)}
                />
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                  }
                >
                  {showPassword ? (
                    <EyeOff size={17} aria-hidden="true" />
                  ) : (
                    <Eye size={17} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              id="admin-login-submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? 'Verificando…' : 'Iniciar sesión'}
            </button>
          </form>

          <Link to="/" className="admin-login-back">
            ← Volver a la tienda pública
          </Link>
        </main>
      </div>
    )
  }

  function handleDismissNotice() {
    setNoticeDismissed(true)
    try {
      window.localStorage.setItem(NOTICE_STORAGE_KEY, '1')
    } catch {
      // Ignorar si localStorage no está disponible.
    }
  }

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-container admin-header__inner">
          <div className="admin-header__left">
            <div className="admin-header__brand">
              <BrandLogo size="sm" />
              <span className="admin-role-badge">
                <Lock size={11} aria-hidden="true" />
                Admin
              </span>
            </div>

            <nav
              className="admin-header__tabs"
              role="tablist"
              aria-label="Secciones del panel administrador"
            >
              {ADMIN_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`admin-tab ${
                    activeTab === tab.id ? 'admin-tab--active' : ''
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <PackageCheck size={14} aria-hidden="true" />
                  {tab.label}
                </button>
              ))}

              <span className="admin-tab admin-tab--future" aria-disabled="true">
                <Sparkles size={13} aria-hidden="true" />
                Salud en Casa · Próximamente
              </span>
            </nav>
          </div>

          <div className="admin-header__right">
            {!noticeDismissed && (
              <div
                className="admin-notice-chip"
                role="note"
                title="Los cambios se guardan únicamente en src/data/catalog-controls.json y nunca modifican ni envían datos a Control Facilito."
              >
                <Info size={13} aria-hidden="true" />
                <span className="admin-notice-chip__text">
                  Solo web · No modifica Control Facilito
                </span>
                <button
                  type="button"
                  className="admin-notice-chip__close"
                  onClick={handleDismissNotice}
                  aria-label="Cerrar aviso de independencia"
                >
                  <X size={12} aria-hidden="true" />
                </button>
              </div>
            )}

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm admin-header-btn"
            >
              <ExternalLink size={13} aria-hidden="true" />
              Ver tienda
            </Link>
            <span className="admin-user-pill">{adminUsername}</span>
            <button
              type="button"
              id="admin-logout-btn"
              className="btn btn-secondary btn-sm admin-header-btn"
              onClick={() => void handleLogout()}
            >
              <LogOut size={13} aria-hidden="true" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="admin-container admin-main">
        {activeTab === 'catalog' && (
          <AdminCatalogTab
            products={products}
            savedControls={savedControls}
            draftControls={draftControls}
            isLoading={isLoadingData}
            isSaving={isSaving}
            saveStatus={saveStatus}
            onDraftChange={(next) => {
              setDraftControls(next)
              if (saveStatus.kind === 'success') {
                setSaveStatus({ kind: 'idle' })
              }
            }}
            onDiscard={handleDiscardChanges}
            onSave={() => void handleSaveAndPublish()}
            onReload={() => void loadWorkspaceData()}
          />
        )}
      </main>
    </div>
  )
}
