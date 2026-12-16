import type { FormPreviewApi } from '../../../../types'

export interface PreviewCalculationsProps {
  preview: FormPreviewApi
}

export type CalculatedStatus = 'ok' | 'undefined' | 'issue'

export interface CalculatedRow {
  key: string
  scope: string
  name: string
  label: string
  reads: string[]
  valueText: string
  status: CalculatedStatus
  detail?: string
}
