import { APP_CONFIG, WHATSAPP_NUMBER } from '@/config/app.config'
import type { CartItem, CartSummary } from '@/types'
import { formatCurrency } from '@/utils/format'

export function buildWhatsAppUrl(message: string): string {
  const digitsOnly = WHATSAPP_NUMBER.replace(/\D/g, '')
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`
}

export function buildGeneralInquiryUrl(topic?: string): string {
  const baseMessage = topic
    ? `Hola ${APP_CONFIG.name}, deseo consultar sobre: ${topic}.`
    : `Hola ${APP_CONFIG.name}, deseo realizar un pedido o recibir asesoramiento farmacéutico en Sacaba y Cochabamba.`
  return buildWhatsAppUrl(baseMessage)
}

export function buildCartOrderMessage(
  items: CartItem[],
  summary: CartSummary,
): string {
  const lines: string[] = [
    `Hola ${APP_CONFIG.name}, quiero confirmar el siguiente pedido:`,
    '',
  ]

  for (const { product, quantity } of items) {
    const subtotalLine = formatCurrency(product.price * quantity)
    const rxTag = product.requiresPrescription ? ' [Requiere receta]' : ''
    lines.push(
      `• ${quantity} x ${product.name} (${product.presentation}) — ${subtotalLine}${rxTag}`,
    )
  }

  lines.push('')
  lines.push(`Subtotal productos: ${formatCurrency(summary.subtotal)}`)
  lines.push('Envío: A coordinar por WhatsApp')
  lines.push(`*Total productos: ${formatCurrency(summary.total)}*`)

  if (summary.hasPrescriptionItems) {
    lines.push('')
    lines.push(
      'Nota: Mi pedido incluye medicamentos con receta médica; la adjuntaré por este chat para su validación.',
    )
  }

  lines.push('')
  lines.push('Entrega en Sacaba / Cochabamba, Bolivia. ¡Gracias!')

  return lines.join('\n')
}

export function buildPrescriptionMessage(payload: {
  customerName: string
  fileName?: string
  fileUrl?: string
  notes?: string
}): string {
  const lines: string[] = [
    `Hola ${APP_CONFIG.name}, soy *${payload.customerName.trim()}* y deseo cotizar una receta médica.`,
  ]

  if (payload.fileUrl) {
    lines.push('')
    lines.push(`Ver receta adjunta (${payload.fileName ?? 'archivo'}):`)
    lines.push(payload.fileUrl)
  } else if (payload.fileName) {
    lines.push(`Archivo listo para adjuntar: ${payload.fileName}`)
  }

  if (payload.notes?.trim()) {
    lines.push('')
    lines.push(`Detalle / medicamentos: ${payload.notes.trim()}`)
  }

  lines.push('')
  lines.push(
    payload.fileUrl
      ? 'Por favor indícame disponibilidad y precio en Bs. ¡Gracias!'
      : 'A continuación envío la foto o PDF de la receta por este medio. ¡Gracias!',
  )

  return lines.join('\n')
}
