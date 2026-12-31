import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import {
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Share2,
  Trash2,
  X,
} from 'lucide-react'
import { UiIcon3D } from '@/components/common/UiIcon3D'
import { WhatsAppIcon3D } from '@/components/common/WhatsAppIcon3D'
import { APP_CONFIG } from '@/config/app.config'
import { usePrescriptionModal } from '@/hooks/usePrescriptionModal'
import {
  canShareFileNatively,
  copyImageToClipboard,
  preparePrescriptionFile,
  sharePrescriptionNatively,
  uploadPrescriptionFile,
} from '@/utils/prescriptionClient'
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
  const [preparedFile, setPreparedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null)
  const [submittedMessage, setSubmittedMessage] = useState('')
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null)
  const [uploadedExpiresDays, setUploadedExpiresDays] = useState<number>(7)
  const [copiedToClipboard, setCopiedToClipboard] = useState(false)
  const [popupBlocked, setPopupBlocked] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [shareError, setShareError] = useState<string | null>(null)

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
    setPreparedFile(null)
    setUploadedFileUrl(null)
    setCopiedToClipboard(false)
    setErrorMessage(null)
    setShareError(null)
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
    setPreparedFile(null)
    setUploadedFileUrl(null)
    setCopiedToClipboard(false)
    setShareError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  function resetSubmissionState() {
    setSubmittedUrl(null)
    setSubmittedMessage('')
    setUploadedFileUrl(null)
    setCopiedToClipboard(false)
    setPopupBlocked(false)
    setErrorMessage(null)
    setShareError(null)
  }

  function handleResetAndClose() {
    if (isSubmitting) return
    resetSubmissionState()
    closeModal()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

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
    setShareError(null)
    setUploadedFileUrl(null)
    setCopiedToClipboard(false)
    setPopupBlocked(false)
    setIsSubmitting(true)

    let nextFileUrl: string | undefined
    let nextExpiresDays = 7
    let nextCopied = false
    let nextPreparedFile: File | null = null

    try {
      if (selectedFile) {
        try {
          nextPreparedFile = await preparePrescriptionFile(selectedFile)
          setPreparedFile(nextPreparedFile)
        } catch (err) {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : 'No pudimos preparar tu archivo. Intenta con una foto JPG o PNG.',
          )
          return
        }

        const uploadResult = await uploadPrescriptionFile(nextPreparedFile)
        if (uploadResult.ok) {
          nextFileUrl = uploadResult.url
          nextExpiresDays = uploadResult.expiresInDays
          setUploadedFileUrl(uploadResult.url)
          setUploadedExpiresDays(uploadResult.expiresInDays)
        } else if (uploadResult.reason === 'validation') {
          setErrorMessage(
            uploadResult.message ??
              'El archivo no es válido. Sube una imagen JPG, PNG, WebP o PDF de hasta 4 MB.',
          )
          return
        } else {
          // Modo respaldo: copia imagen al portapapeles en escritorio si es posible
          nextCopied = await copyImageToClipboard(nextPreparedFile)
          setCopiedToClipboard(nextCopied)
        }
      }

      const message = buildPrescriptionMessage({
        customerName,
        fileName: selectedFile?.name,
        fileUrl: nextFileUrl,
        notes,
      })
      const url = buildWhatsAppUrl(message)

      setSubmittedMessage(message)
      setSubmittedUrl(url)
      setUploadedExpiresDays(nextExpiresDays)

      const opened = window.open(url, '_blank', 'noopener,noreferrer')
      setPopupBlocked(!opened)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleNativeShare() {
    const fileToShare = preparedFile ?? selectedFile
    if (!fileToShare) return
    setShareError(null)
    const ok = await sharePrescriptionNatively(fileToShare, submittedMessage)
    if (!ok) {
      setShareError(
        'Si tu dispositivo no abrió WhatsApp con el archivo, toca el botón verde y adjúntalo con el ícono de clip (📎).',
      )
    }
  }

  const shareableFile = preparedFile ?? selectedFile
  const showNativeShare =
    Boolean(submittedUrl) &&
    !uploadedFileUrl &&
    canShareFileNatively(shareableFile)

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
            disabled={isSubmitting}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        {submittedUrl ? (
          <div className="rx-modal__success" role="status">
            <span className="rx-modal__success-icon" aria-hidden="true">
              <CheckCircle2 size={30} />
            </span>
            <h3 className="rx-modal__success-title">
              {uploadedFileUrl
                ? '¡Receta lista y enlazada!'
                : '¡Mensaje listo para WhatsApp!'}
            </h3>

            {selectedFile && (
              <div className="rx-success-file">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Vista previa de receta"
                    className="rx-success-file__thumb"
                  />
                ) : (
                  <UiIcon3D name="receta" size={48} variant="surface" eager />
                )}
                <div className="rx-success-file__info">
                  <strong className="rx-success-file__name">
                    {selectedFile.name}
                  </strong>
                  {uploadedFileUrl ? (
                    <span className="rx-success-badge rx-success-badge--ok">
                      Enlace incluido en el mensaje ({uploadedExpiresDays} días)
                    </span>
                  ) : copiedToClipboard ? (
                    <span className="rx-success-badge rx-success-badge--info">
                      <ClipboardCheck size={12} aria-hidden="true" />
                      Foto copiada al portapapeles
                    </span>
                  ) : (
                    <span className="rx-success-badge rx-success-badge--warn">
                      Lista para adjuntar con el clip (📎)
                    </span>
                  )}
                </div>
              </div>
            )}

            <p className="rx-modal__success-text">
              {uploadedFileUrl ? (
                <>
                  El enlace directo a tu receta ya va incluido en el mensaje
                  para <strong>{APP_CONFIG.name}</strong> (
                  {APP_CONFIG.whatsappDisplay}). El farmacéutico podrá verla de
                  inmediato al recibir tu chat.
                </>
              ) : copiedToClipboard ? (
                <>
                  Al abrir WhatsApp, presiona <strong>Pegar (Ctrl+V)</strong> en
                  el chat para enviar la foto junto con tu mensaje a{' '}
                  <strong>{APP_CONFIG.name}</strong>.
                </>
              ) : selectedFile ? (
                <>
                  Preparamos tu mensaje para <strong>{APP_CONFIG.name}</strong>{' '}
                  ({APP_CONFIG.whatsappDisplay}). Adjunta tu archivo en el chat
                  con el ícono de clip (📎) o usa el botón de compartir en tu
                  celular.
                </>
              ) : (
                <>
                  Preparamos tu solicitud para el equipo farmacéutico de{' '}
                  <strong>{APP_CONFIG.name}</strong> (
                  {APP_CONFIG.whatsappDisplay}).
                </>
              )}
            </p>

            {popupBlocked && (
              <p className="rx-modal__popup-hint">
                Tu navegador bloqueó la apertura automática. Toca el botón verde
                de abajo para abrir WhatsApp.
              </p>
            )}

            {shareError && (
              <p className="rx-modal__error" role="alert">
                {shareError}
              </p>
            )}

            <div className="rx-modal__success-actions">
              <a
                href={submittedUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="rx-open-whatsapp-link"
                className="btn btn-whatsapp btn-block"
              >
                <WhatsAppIcon3D size={22} />
                {uploadedFileUrl
                  ? 'Abrir WhatsApp con mi receta'
                  : 'Abrir WhatsApp'}
                <ExternalLink size={15} aria-hidden="true" />
              </a>

              {showNativeShare && (
                <button
                  type="button"
                  id="rx-native-share-btn"
                  className="btn btn-primary btn-block"
                  onClick={handleNativeShare}
                >
                  <Share2 size={16} aria-hidden="true" />
                  Compartir foto/PDF desde tu celular
                </button>
              )}

              {uploadedFileUrl && (
                <a
                  href={uploadedFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="rx-view-uploaded-link"
                  className="btn btn-secondary btn-block"
                >
                  Ver foto/PDF subido
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              )}

              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={resetSubmissionState}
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
                disabled={isSubmitting}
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
                    <UiIcon3D name="receta" size={56} variant="surface" eager />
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
                    disabled={isSubmitting}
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
                    Formatos permitidos: JPG, PNG, WebP o PDF (máx. 4 MB)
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
                disabled={isSubmitting}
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
                disabled={isSubmitting}
              />
            </div>

            {errorMessage && (
              <p className="rx-modal__error" role="alert">
                {errorMessage}
              </p>
            )}

            <p className="rx-modal__note">
              Al presionar enviar prepararemos tu receta de forma segura y
              abriremos WhatsApp con el enlace directo a tu foto o PDF (o lista
              para adjuntar si no hay conexión al almacenamiento).
            </p>

            <div className="rx-modal__actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleResetAndClose}
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              <button
                type="submit"
                id="rx-submit-whatsapp-btn"
                className="btn btn-whatsapp"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="rx-spinner" aria-hidden="true" />
                    Subiendo receta...
                  </>
                ) : (
                  <>
                    <WhatsAppIcon3D size={22} />
                    Enviar receta por WhatsApp
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
