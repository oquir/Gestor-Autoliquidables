import { useState } from 'react'
import { INDUSTRIA_COMERCIO_INTRO_STEPS } from '../../constants'
import { useFormStore } from '../../store'
import type { RitFormType } from '../../types'
import type { UseSetupWizardResult, WizardSelection, WizardStep } from './useSetupWizard.types'

// Asistente mientras setupConfig.isComplete es falso: tipo, el tramite si es RIT, y el modal de
// entrada. Industria y Comercio y el RIT saltan la ultima pregunta: sus plantillas ya traen lo suyo
// (el RIT no tiene modal de entrada). Abrir un exportado va por useProjectImport.
export function useSetupWizard(): UseSetupWizardResult {
  const completeSetup = useFormStore((state) => state.completeSetup)
  const [step, setStep] = useState<WizardStep>(1)
  const [selection, setSelection] = useState<WizardSelection | null>(null)
  const [ritFormType, setRitFormType] = useState<RitFormType | null>(null)
  const [hasIntroModal, setHasIntroModal] = useState<boolean | null>(null)
  const [introModalSteps, setIntroModalSteps] = useState<number>(1)

  const canProceed: boolean = step === 'rit' ? ritFormType !== null : selection !== null
  const canFinish: boolean = hasIntroModal !== null

  function goNext(): void {
    if (step === 'rit') {
      if (ritFormType !== null) {
        completeSetup({ formType: ritFormType, hasIntroModal: false, introModalSteps: 0 })
      }
      return
    }

    if (selection === 'import') {
      setStep('import')
      return
    }

    if (selection === 'rit') {
      setStep('rit')
      return
    }

    if (selection === 'industria_comercio') {
      completeSetup({
        formType: selection,
        hasIntroModal: true,
        introModalSteps: INDUSTRIA_COMERCIO_INTRO_STEPS,
      })
      return
    }
    setStep(2)
  }

  // Lo elegido se conserva al volver.
  function goBack(): void {
    setStep(1)
  }

  function handleFinish(): void {
    if (selection === null || selection === 'import' || selection === 'rit') return
    if (hasIntroModal === null) return

    completeSetup({
      formType: selection,
      hasIntroModal,
      introModalSteps: hasIntroModal ? introModalSteps : 0,
    })
  }

  return {
    step,
    selection,
    ritFormType,
    hasIntroModal,
    introModalSteps,
    canProceed,
    canFinish,
    setSelection,
    setRitFormType,
    setHasIntroModal,
    setIntroModalSteps,
    goNext,
    goBack,
    handleFinish,
  }
}
