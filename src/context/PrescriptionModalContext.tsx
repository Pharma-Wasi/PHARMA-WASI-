import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { PrescriptionModalContext } from './prescriptionModalContextInstance'

export function PrescriptionModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  const openModal = useCallback(() => setIsOpen(true), [])
  const closeModal = useCallback(() => setIsOpen(false), [])

  const value = useMemo(
    () => ({ isOpen, openModal, closeModal }),
    [isOpen, openModal, closeModal],
  )

  return (
    <PrescriptionModalContext.Provider value={value}>
      {children}
    </PrescriptionModalContext.Provider>
  )
}
