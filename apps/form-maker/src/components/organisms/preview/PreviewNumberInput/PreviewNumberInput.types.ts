import type { ExportedField } from '../../../../types'
import type { PreviewErrorAttributes } from '../../../../types'

export interface PreviewNumberInputProps {
  field: ExportedField
  value: unknown
  disabled: boolean
  inputId: string
  // aria-invalid y aria-describedby hacia el error; vacio sin error a la vista.
  errorAttributes: PreviewErrorAttributes
  // Las arma PreviewFieldControl, que sabe si el campo esta en rojo.
  className: string
  onChange: (value: unknown) => void
}
