import type { ExportedStep } from '../../../../types'

export interface PreviewStepListProps {
  // model.steps completo (con ocultos).
  steps: ExportedStep[]
  currentStepId: string | undefined
  hasIntro: boolean
  onJump: (index: number) => void
  onOpenIntro: () => void
}
