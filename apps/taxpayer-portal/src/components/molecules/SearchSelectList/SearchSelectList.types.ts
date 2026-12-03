import type { CatalogOption } from '../../../types'

export interface SearchSelectListProps {
  results: CatalogOption[]
  // Lo buscado, para decir que no hubo resultados: el mismo texto con el que se filtro results.
  searched: string
  selectedId: string | undefined
  // Distingue "esta actividad no trae tarifa" de "este catalogo no tiene tarifas".
  showsTarifa: boolean
  onChoose: (option: CatalogOption) => void
}
