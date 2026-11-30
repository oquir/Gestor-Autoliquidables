import { useEffect, useRef, useState } from 'react'
import { saveDraftOrWarn } from '../../lib'
import { useFormStore } from '../../store'
import { JUST_SAVED_DURATION_MS } from './useSaveButton.constants'
import type { UseSaveButtonResult } from './useSaveButton.types'

// Avisa "guardado" tambien con el autoguardado: observa lastSavedAt.
export function useSaveButton(): UseSaveButtonResult {
  const markSaved = useFormStore((state) => state.markSaved)
  const lastSavedAt = useFormStore((state) => state.lastSavedAt)
  const [justSaved, setJustSaved] = useState<boolean>(false)
  const timeoutRef = useRef<number | null>(null)
  const previousSavedAtRef = useRef<string | null>(lastSavedAt)

  function handleSave(): void {
    const { formSteps, introModal, formScript, setupConfig } = useFormStore.getState()
    void saveDraftOrWarn({ formSteps, introModal, formScript, setupConfig }, markSaved)
  }

  useEffect(() => {
    if (lastSavedAt === previousSavedAtRef.current) return
    previousSavedAtRef.current = lastSavedAt
    if (!lastSavedAt) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacciona a un guardado escrito en el store
    setJustSaved(true)
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => setJustSaved(false), JUST_SAVED_DURATION_MS)
  }, [lastSavedAt])

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
    }
  }, [])

  return { lastSavedAt, justSaved, handleSave }
}
