import type { ThemePalette, WizardStepLabel } from '../../../types'

export interface StepperBarProps {
  current: number
  labels: WizardStepLabel[]
  colors: ThemePalette
  showNumberStep?: boolean
}
