import { useContext } from 'react'
import { PrescriptionModalContext } from '@/context/prescriptionModalContextInstance'
import type { PrescriptionModalContextValue } from '@/context/prescriptionModalContextInstance'

export function usePrescriptionModal(): PrescriptionModalContextValue {
  const context = useContext(PrescriptionModalContext)
  if (!context) {
    throw new Error(
      'usePrescriptionModal debe utilizarse dentro de un <PrescriptionModalProvider>.',
    )
  }
  return context
}
