import type { PreviewErrorAttributes } from '../../../../types'
import type { CatalogOption } from '../../../../types/catalog'

export interface PreviewSearchSelectProps {
  inputId: string
  // aria-invalid y aria-describedby hacia el error; vacio sin error a la vista.
  errorAttributes: PreviewErrorAttributes
  label: string
  options: CatalogOption[]
  value: unknown
  disabled: boolean
  invalid: boolean
  showsTarifa: boolean
  placeholder?: string
  onChange: (value: unknown) => void
}
