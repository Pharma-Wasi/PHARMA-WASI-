import { createContext } from 'react'

export interface PrescriptionModalContextValue {
  isOpen: boolean
  openModal: () => void
  closeModal: () => void
}

export const PrescriptionModalContext =
  createContext<PrescriptionModalContextValue | null>(null)
