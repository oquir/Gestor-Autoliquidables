import type { ExportedRow, RuntimeScope, SchemaFormApi } from '../../../../types'

export interface SchemaRowsGridProps {
  rows: ExportedRow[]
  scope: RuntimeScope
  api: SchemaFormApi
  groupId?: string
  itemIndex?: number
}
