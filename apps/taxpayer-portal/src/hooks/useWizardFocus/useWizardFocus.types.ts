import type { FormEvent, RefObject } from 'react'
import type { StepAdvanceOutcome } from '../../types'

export interface UseWizardFocusParams {
  introOpen: boolean
  introStep: number
  introCount: number
  nextIntro: () => StepAdvanceOutcome
  backIntro: () => void
  step: number
  stepCount: number
  next: () => StepAdvanceOutcome
  back: () => void
  submit: () => StepAdvanceOutcome
}

export interface UseWizardFocusResult {
  // Lo de detras del modal (queda inert mientras se ve) y el modal mismo.
  formScopeRef: RefObject<HTMLDivElement | null>
  introScopeRef: RefObject<HTMLDivElement | null>
  // El texto de la linea de estado (role="status").
  announcement: string
  handleNextIntro: () => void
  handleBackIntro: () => void
  handleNext: () => void
  handleBack: () => void
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export interface Announcement {
  text: string
  seq: number
}
