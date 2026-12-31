import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Trash2,
  X,
} from 'lucide-react'
import { WhatsAppIcon3D } from '@/components/common/WhatsAppIcon3D'
import { APP_CONFIG } from '@/config/app.config'
import { usePrescriptionModal } from '@/hooks/usePrescriptionModal'
import { buildPrescriptionMessage, buildWhatsAppUrl } from '@/utils/whatsapp'
import './PrescriptionModal.css'

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function PrescriptionModal() {
  const { isOpen, closeModal } = usePrescriptionModal()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [customerName, setCustomerName] = useState('')
  const [notes, setNotes] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeModal()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, closeModal])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  if (!isOpen) return null

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }
    setSelectedFile(file)
    setErrorMessage(null)
    if (file && file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  function handleRemoveFile() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  function handleResetAndClose() {
    setSubmittedUrl(null)
    setErrorMessage(null)
    closeModal()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!customerName.trim()) {
      setErrorMessage('Por favor ingresa tu nombre para atender tu cotización.')
      return
    }
    if (!selectedFile && !notes.trim()) {
      setErrorMessage(
        'Adjunta una foto/PDF de tu receta o describe los medicamentos que necesitas.',
      )
      return
    }

    setErrorMessage(null)
    const message = buildPrescriptionMessage({
      customerName,
      fileName: selectedFile?.name,
      notes,
    })
    const url = buildWhatsAppUrl(message)
    setSubmittedUrl(url)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="rx-modal-root">
      <div
        className="rx-modal__backdrop"
        onClick={handleResetAndClose}
        aria-hidden="true"
      />
      <div
        id="prescription-modal"
        className="rx-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rx-modal-title"
      >
        <header className="rx-modal__header">
          <div>
            <p className="rx-modal__eyebrow">Cotización rápida en minutos</p>
            <h2 id="rx-modal-title" className="rx-modal__title">
              Subir Receta Médica
            </h2>
          </div>
          <button
            type="button"
            id="rx-modal-close-btn"
            className="rx-modal__close"
            onClick={handleResetAndClose}
            aria-label="Cerrar ventana de receta"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        {submittedUrl ? (
          <div className="rx-modal__success" role="status">
            <span className="rx-modal__success-icon" aria-hidden="true">
              <CheckCircle2 size={32} />
            </span>
            <h3 className="rx-modal__success-title">
              ¡Mensaje listo para WhatsApp!
            </h3>
            <p className="rx-modal__success-text">
              Preparamos tu solicitud para el equipo farmacéutico de{' '}
              <strong>{APP_CONFIG.name}</strong> ({APP_CONFIG.whatsappDisplay}).
              Recuerda adjuntar la foto o PDF de tu receta directamente en el
              chat.
            </p>
            <div className="rx-modal__success-actions">
              <a
                href={submittedUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="rx-open-whatsapp-link"
                className="btn btn-whatsapp btn-block"
              >
                <WhatsAppIcon3D size={22} />
                Abrir WhatsApp nuevamente
                <ExternalLink size={15} aria-hidden="true" />
              </a>
              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={() => {
                  setSubmittedUrl(null)
                }}
              >
                Editar solicitud
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-block"
                onClick={handleResetAndClose}
              >
                Cerrar
              </button>
            </div>
          </div>
        ) : (
          <form className="rx-modal__form" onSubmit={handleSubmit}>
            <div className="rx-upload-zone">
              <input
                ref={fileInputRef}
                id="rx-file-input"
                type="file"
                accept="image/*,.pdf"
                className="sr-only"
                onChange={handleFileChange}
              />

              {selectedFile ? (
                <div className="rx-file-preview">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Vista previa de receta"
                      className="rx-file-preview__thumb"
                    />
                  ) : (
                    <span className="rx-file-preview__doc" aria-hidden="true">
                      <FileText size={26} />
                    </span>
                  )}
                  <div className="rx-file-preview__info">
                    <strong
                      id="rx-selected-filename"
                      className="rx-file-preview__name"
                    >
                      {selectedFile.name}
                    </strong>
                    <span className="rx-file-preview__size">
                      {formatFileSize(selectedFile.size)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="rx-file-preview__remove"
                    onClick={handleRemoveFile}
                    aria-label="Quitar archivo"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <label htmlFor="rx-file-input" className="rx-upload-label">
                  <span className="rx-upload-label__icon" aria-hidden="true">
                    <img
                      src="/icons-3d/receta.webp"
                      alt=""
                      width={68}
                      height={68}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      className="rx-upload-label__img"
                    />
                  </span>
                  <strong className="rx-upload-label__title">
                    Selecciona una foto o PDF de tu receta
                  </strong>
                  <span className="rx-upload-label__hint">
                    Formatos permitidos: JPG, PNG o PDF
                  </span>
                </label>
              )}
            </div>

            <div>
              <label htmlFor="rx-customer-name" className="field-label">
                Tu nombre completo *
              </label>
              <input
                id="rx-customer-name"
                type="text"
                className="field-input"
                placeholder="Ej. Carlos Mendoza"
                value={customerName}
                onChange={(event) => {
                  setCustomerName(event.target.value)
                  setErrorMessage(null)
                }}
                required
              />
            </div>

            <div>
              <label htmlFor="rx-notes" className="field-label">
                Medicamentos o indicaciones adicionales
              </label>
              <textarea
                id="rx-notes"
                rows={3}
                className="field-textarea"
                placeholder="Escribe los medicamentos si no adjuntas archivo, o indica tu zona de entrega en Cochabamba."
                value={notes}
                onChange={(event) => {
                  setNotes(event.target.value)
                  setErrorMessage(null)
                }}
              />
            </div>

            {errorMessage && (
              <p className="rx-modal__error" role="alert">
                {errorMessage}
              </p>
            )}

            <p className="rx-modal__note">
              Al presionar enviar se abrirá WhatsApp con tu mensaje preparado
              para que adjuntes la imagen o PDF en el chat con un farmacéutico.
            </p>

            <div className="rx-modal__actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleResetAndClose}
              >
                Cancelar
              </button>
              <button
                type="submit"
                id="rx-submit-whatsapp-btn"
                className="btn btn-whatsapp"
              >
                <WhatsAppIcon3D size={22} />
                Enviar receta por WhatsApp
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
