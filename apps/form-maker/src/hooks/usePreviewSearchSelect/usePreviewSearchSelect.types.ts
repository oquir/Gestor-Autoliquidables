import type { RefObject } from 'react'
import type { CatalogOption } from '../../types'

export interface UsePreviewSearchSelectParams {
  options: CatalogOption[]
  value: unknown
  onChange: (value: unknown) => void
}

export interface UsePreviewSearchSelectResult {
  isOpen: boolean
  query: string
  searchRef: RefObject<HTMLInputElement | null>
  // El boton que abre: al cerrar el foco vuelve a el.
  triggerRef: RefObject<HTMLButtonElement | null>
  // El panel del dialogo: Tab no sale de el.
  panelRef: RefObject<HTMLDivElement | null>
  selected: CatalogOption | null
  results: CatalogOption[]
  open: () => void
  close: () => void
  setQuery: (query: string) => void
  choose: (option: CatalogOption) => void
}
