import './PageLoader.css'

export function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="page-loader__spinner" aria-hidden="true" />
      <span className="page-loader__label">Cargando Pharma-Wasi…</span>
    </div>
  )
}
