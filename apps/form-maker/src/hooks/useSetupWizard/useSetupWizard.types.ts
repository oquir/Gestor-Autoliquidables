import type { DeclarationFormType, RitFormType } from '../../types'

// Lo que se elige en el primer paso: una declaracion, el RIT (el tramite se elige despues) o abrir
// un exportado.
export type WizardSelection = DeclarationFormType | 'rit' | 'import'

export type WizardStep = 1 | 'rit' | 2 | 'import'

export interface UseSetupWizardResult {
  step: WizardStep
  selection: WizardSelection | null
  ritFormType: RitFormType | null
  hasIntroModal: boolean | null
  introModalSteps: number
  canProceed: boolean
  canFinish: boolean
  setSelection: (selection: WizardSelection) => void
  setRitFormType: (formType: RitFormType) => void
  setHasIntroModal: (value: boolean) => void
  setIntroModalSteps: (count: number) => void
  goNext: () => void
  goBack: () => void
  handleFinish: () => void
}
