import type { ThemePalette } from '../../../types'

type StepLabel = {
  primary: string
  secondary?: string
}

export type StepPointerProps = {
  num: string
  isActive?: boolean
  isDone?: boolean
  lbl: StepLabel
  totalSteps: number
  isMobile?: boolean
  colors: ThemePalette
  showNumbers?: boolean
}
