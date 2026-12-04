import type { RefObject } from 'react'
import type { CatalogOption } from '../../types'

export interface UseSearchSelectParams {
  options: CatalogOption[]
  value: unknown
  onChange: (value: unknown) => void
}

export interface UseSearchSelectResult {
  isOpen: boolean
  query: string
  searchRef: RefObject<HTMLInputElement | null>
  // El boton que abre el panel (recibe el foco al cerrar) y el panel (Tab da la vuelta adentro).
  triggerRef: RefObject<HTMLButtonElement | null>
  panelRef: RefObject<HTMLDialogElement | null>
  selected: CatalogOption | null
  // Lo buscado: el texto al que corresponde results. Va un paso atras de query mientras la lista se
  // pone al dia.
  searched: string
  results: CatalogOption[]
  open: () => void
  close: () => void
  setQuery: (query: string) => void
  // Elegir es lo unico que se puede hacer aca: el modal no deja el campo vacio.
  choose: (option: CatalogOption) => void
}
