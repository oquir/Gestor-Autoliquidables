import type { PreviewErrorAttributes } from '../../../../types'

export interface PreviewDatalistInputProps {
  inputId: string
  // aria-invalid y aria-describedby hacia el error; vacio sin error a la vista.
  errorAttributes: PreviewErrorAttributes
  // Ya limpias desde el export.
  suggestions: string[]
  value: string
  placeholder: string | undefined
  maxLength: number | undefined
  disabled: boolean
  // Calculado: se enfoca y se lee, no se edita.
  readOnly: boolean
  // Las arma PreviewFieldControl, que sabe si el campo esta en rojo.
  className: string
  onChange: (value: string) => void
}
