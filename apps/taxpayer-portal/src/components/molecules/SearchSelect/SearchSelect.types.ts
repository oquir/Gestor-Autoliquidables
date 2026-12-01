import type { CatalogOption, SchemaErrorAttributes } from '../../../types'

export interface SearchSelectProps {
  inputId: string
  errorAttributes: SchemaErrorAttributes
  label: string
  // El texto del boton sin opcion elegida; sin el, "Buscar…".
  placeholder: string | undefined
  options: CatalogOption[]
  value: unknown
  disabled: boolean
  invalid: boolean
  // Distingue "esta actividad no trae tarifa" de "este catalogo no tiene tarifas".
  showsTarifa: boolean
  onChange: (value: unknown) => void
}
