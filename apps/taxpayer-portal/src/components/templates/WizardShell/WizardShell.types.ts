import type { FormEventHandler, ReactNode } from 'react'
import type { ThemePalette, WizardStepLabel } from '../../../types'

export type WizardShellProps = {
  identity: string
  step: number
  labels: WizardStepLabel[]
  colors: ThemePalette
  isLastStep: boolean
  isLoading?: boolean
  onBack: () => void
  onNext: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
  children: ReactNode
}
