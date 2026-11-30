import type { ExportedField } from '../../../../types'
import type { PreviewErrorAttributes } from '../../../../types'

export interface PreviewNumberInputProps {
  field: ExportedField
  value: unknown
  disabled: boolean
  // Calculado: se enfoca y se lee, no se edita.
  readOnly: boolean
  inputId: string
  // aria-invalid y aria-describedby hacia el error; vacio sin error a la vista.
  errorAttributes: PreviewErrorAttributes
  // Las arma PreviewFieldControl, que sabe si el campo esta en rojo.
  className: string
  onChange: (value: unknown) => void
}
