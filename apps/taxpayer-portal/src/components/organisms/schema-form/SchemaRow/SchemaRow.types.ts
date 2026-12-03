import type { ExportedRow, SchemaFieldProps } from '../../../../types'

export interface SchemaRowProps {
  row: ExportedRow
  // Lo de cada campo de la fila, en el orden de row.fields.
  fields: SchemaFieldProps[]
}
