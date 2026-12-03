import type { CatalogOption } from '../../../types'

export interface SearchSelectOptionProps {
  option: CatalogOption
  selected: boolean
  // Distingue "esta actividad no trae tarifa" de "este catalogo no tiene tarifas".
  showsTarifa: boolean
  onChoose: (option: CatalogOption) => void
}
