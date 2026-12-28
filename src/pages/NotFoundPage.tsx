import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import './NotFoundPage.css'

export default function NotFoundPage() {
  useDocumentMeta({
    title: 'Página no encontrada',
    description: 'La ruta solicitada no existe en Pharma-Wasi.',
  })

  return (
    <section className="container not-found">
      <span className="not-found__icon" aria-hidden="true">
        <Compass size={32} />
      </span>
      <p className="not-found__code">Error 404</p>
      <h1 className="not-found__title">No encontramos esta página</h1>
      <p className="not-found__text">
        La dirección que ingresaste no existe o fue movida. Puedes volver al
        inicio o explorar nuestro catálogo de productos farmacéuticos.
      </p>
      <div className="not-found__actions">
        <Link to="/" className="btn btn-primary btn-lg">
          <ArrowLeft size={17} aria-hidden="true" />
          Ir al inicio
        </Link>
        <Link to="/catalogo" className="btn btn-secondary btn-lg">
          Ver catálogo
        </Link>
      </div>
    </section>
  )
}
