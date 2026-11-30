import type { KeyboardEvent } from 'react'
import { TOUCH_POINTER_QUERY } from '../../../../constants'
import {
  ERROR_TARGET_SELECTOR,
  FIRST_OPTION_SELECTOR,
  OPTION_GROUP_SELECTOR,
  TEXT_ENTRY_SELECTOR,
} from './PreviewForm.constants'

// Los campos que abren teclado, en orden de DOM (el de colStart, como se ven). Lo de un dialogo
// de adentro (el buscador de search_select) queda afuera: tiene su propio Enter. El modal de entrada
// tambien es un dialogo: se compara con el del propio scope, no con ninguno.
function textEntriesIn(scope: HTMLElement): HTMLElement[] {
  const ownDialog: Element | null = scope.closest('[role="dialog"]')

  return [...scope.querySelectorAll<HTMLElement>(TEXT_ENTRY_SELECTOR)].filter(
    (element) => element.closest('[role="dialog"]') === ownDialog,
  )
}

// La tecla de accion del teclado: "siguiente" en todos y "listo" en el ultimo. En el escritorio no
// hay teclado en pantalla y el atributo no hace nada.
export function labelEnterKeys(scope: HTMLElement | null): void {
  if (!scope) return
  const entries: HTMLElement[] = textEntriesIn(scope)
  entries.forEach((element, index) => {
    if (element instanceof HTMLTextAreaElement) return
    element.enterKeyHint = index === entries.length - 1 ? 'done' : 'next'
  })
}

// Fuera de un <form> el navegador no salta solo: Enter pasa al campo siguiente o, en el ultimo,
// cierra el teclado. Solo en tactil; con mouse Enter sigue sin hacer nada.
export function handleEnterKey(event: KeyboardEvent<HTMLElement>): void {
  if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
  if (!window.matchMedia(TOUCH_POINTER_QUERY).matches) return

  const target: EventTarget = event.target
  if (!(target instanceof HTMLInputElement)) return
  const entries: HTMLElement[] = textEntriesIn(event.currentTarget)
  const index: number = entries.indexOf(target)
  if (index === -1) return

  event.preventDefault()
  const next: HTMLElement | undefined = entries[index + 1]
  if (next) next.focus()
  else target.blur()
}

// Al no poder avanzar, el foco va al primer error del paso: si no, quien no ve no se entera de que
// se quedo donde estaba.
export function focusFirstError(scope: HTMLElement | null): void {
  const target: HTMLElement | null | undefined =
    scope?.querySelector<HTMLElement>(ERROR_TARGET_SELECTOR)
  if (!target) return

  const focusable: HTMLElement | null = target.matches(OPTION_GROUP_SELECTOR)
    ? target.querySelector<HTMLElement>(FIRST_OPTION_SELECTOR)
    : target
  focusable?.focus()
}

// Al cambiar de paso el foco va a su titulo, que el lector lee. En el celular la tarjeta ya se
// desplazo arriba: sin scroll de mas.
export function focusStepTitle(scope: HTMLElement | null, preventScroll: boolean): void {
  scope?.querySelector<HTMLElement>('[data-step-title]')?.focus({ preventScroll })
}

export function blockedAnnouncement(errorCount: number): string {
  return errorCount === 1
    ? 'No se puede continuar: hay 1 error por corregir.'
    : `No se puede continuar: hay ${errorCount} errores por corregir.`
}

export function stepAnnouncement(stepNumber: number, stepCount: number): string {
  return `Paso ${stepNumber} de ${stepCount}`
}

export function introAnnouncement(introNumber: number, introCount: number): string {
  return `Modal de entrada, paso ${introNumber} de ${introCount}`
}
