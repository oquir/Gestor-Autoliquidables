import type { DateFormatId } from '../../../../types/fieldDate'
import type { PreviewErrorAttributes } from '../../../../types'

export interface PreviewDateInputProps {
  id?: string
  ariaLabel?: string
  // aria-invalid y aria-describedby hacia el error; vacio sin error a la vista.
  errorAttributes: PreviewErrorAttributes
  // Sin formato, el input del navegador; con formato, texto con mascara y calendario aparte.
  format: DateFormatId | undefined
  withTime: boolean
  // El valor interno (AAAA-MM-DD) o el texto a medio escribir.
  value: string
  min?: string
  max: string
  disabled: boolean
  // Calculado: se enfoca y se lee, no se edita.
  readOnly: boolean
  // Las arma PreviewFieldControl, que sabe si el campo esta en rojo.
  className: string
  onChange: (value: string) => void
}
