import type { CatalogOption } from '../../types'

// Sin tildes y en minusculas: el catalogo viene acentuado y en mayusculas. NFD separa la tilde y
// \p{M} se la lleva.
function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

// Se busca sobre el codigo y la descripcion juntos, que es lo que la fila muestra.
export function filterOptions(options: CatalogOption[], query: string): CatalogOption[] {
  const needle: string = normalize(query.trim())
  if (needle === '') return options

  return options.filter((option) =>
    normalize(`${option.code ?? ''} ${option.label}`).includes(needle),
  )
}

export function findSelected(options: CatalogOption[], value: unknown): CatalogOption | null {
  if (value === undefined || value === null || value === '') return null

  const id: string = String(value)

  return options.find((option) => option.id === id) ?? null
}

// El panel es modal: Tab y Shift+Tab dan la vuelta adentro en vez de salir a la pagina de atras.
export function keepTabInside(event: KeyboardEvent, panel: HTMLElement | null): void {
  if (!panel) return
  const focusables: HTMLElement[] = [
    ...panel.querySelectorAll<HTMLElement>('input:not(:disabled), button:not(:disabled)'),
  ]
  if (focusables.length === 0) return

  const first: HTMLElement = focusables[0]
  const last: HTMLElement = focusables[focusables.length - 1]
  const active: Element | null = document.activeElement
  const isInside: boolean = active !== null && panel.contains(active)

  if (event.shiftKey && (active === first || !isInside)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && (active === last || !isInside)) {
    event.preventDefault()
    first.focus()
  }
}
