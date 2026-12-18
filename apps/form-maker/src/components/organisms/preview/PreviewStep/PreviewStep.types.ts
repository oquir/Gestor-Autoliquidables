import type { ExportedRow, ExportedStep } from '../../../../types'
import type { FormPreviewApi } from '../../../../types'

export interface PreviewStepProps {
  step: ExportedStep
  preview: FormPreviewApi
  // Para que el modal de entrada se nombre con el titulo del paso (aria-labelledby).
  titleId?: string
  inspect?: boolean
}

export type PreviewBlock =
  { kind: 'rows'; rows: ExportedRow[] } | { kind: 'group'; groupId: string; rows: ExportedRow[] }
