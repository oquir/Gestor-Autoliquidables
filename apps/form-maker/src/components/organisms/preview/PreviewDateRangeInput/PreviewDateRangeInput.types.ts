import type { DateFormatId } from '../../../../types/fieldDate'
import type { PreviewErrorAttributes } from '../../../../types'

export interface PreviewDateRangeInputProps {
  label: string
  // aria-invalid y aria-describedby hacia el error; vacio sin error a la vista.
  errorAttributes: PreviewErrorAttributes
  value: unknown
  disabled: boolean
  // Calculado: se enfoca y se lee, no se edita.
  readOnly: boolean
  inputId: string
  format: DateFormatId | undefined
  withTime: boolean
  max: string
  // Las arma PreviewFieldControl, que sabe si el campo esta en rojo.
  className: string
  onChange: (value: unknown) => void
}
