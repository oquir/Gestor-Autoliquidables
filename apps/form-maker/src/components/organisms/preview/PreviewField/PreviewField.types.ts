import type { CatalogBank } from '../../../../types'
import type { ExportedField, ExportedTooltip } from '../../../../types'
import type { RuntimeScope } from '../../../../types'

export interface PreviewFieldProps {
  field: ExportedField
  scope: RuntimeScope
  catalogBank: CatalogBank
  externalLabel: string | undefined
  linkedTooltip: ExportedTooltip | undefined
  error: string | undefined
  // La repeticion del grupo, si el campo esta en uno: hace unicos sus ids.
  itemIndex?: number
  onChange: (value: unknown) => void
  inspect?: boolean
}

export interface InspectionTagProps {
  field: ExportedField
  scope: RuntimeScope
}
