import type { ExportedStep, PreviewAdvanceOutcome } from '../../types'

export interface UsePreviewNavigationResult {
  step: ExportedStep | undefined
  stepNumber: number
  stepCount: number
  isFirstStep: boolean
  isLastStep: boolean
  submitted: boolean
  // Hacia donde fue el ultimo cambio de paso: decide de que lado entra el paso nuevo.
  direction: 'forward' | 'back'
  showIntro: boolean
  introStep: ExportedStep | undefined
  introNumber: number
  introCount: number
  isLastIntroStep: boolean
  // Devuelven que paso para que la vista mueva el foco y lo anuncie al lector de pantalla.
  advance: () => PreviewAdvanceOutcome
  goBack: () => void
  advanceIntro: () => PreviewAdvanceOutcome
  restart: () => void
  // Navegacion libre: devuelven el numero al que saltaron, o null si el
  // salto se ignoro (modo apagado, paso oculto, indice fuera de rango o el mismo paso).
  goToStep: (index: number) => number | null
  openIntro: (index?: number) => number | null
}
