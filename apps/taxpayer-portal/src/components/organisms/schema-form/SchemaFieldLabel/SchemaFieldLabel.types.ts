import type { ExportedField } from '../../../../types'

export interface SchemaFieldLabelProps {
  field: ExportedField
  labelId: string
  // El control al que apunta el <label for>.
  inputId: string
  // Un grupo de opciones no tiene un control al que apunte un <label for>: se nombra por id.
  optionGroup: boolean
  required: boolean
}
