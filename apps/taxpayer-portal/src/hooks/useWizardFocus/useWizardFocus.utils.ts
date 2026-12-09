import {
  ERROR_TARGET_SELECTOR,
  FIRST_OPTION_SELECTOR,
  OPTION_GROUP_SELECTOR,
  STEP_TITLE_SELECTOR,
} from './useWizardFocus.constants'

// Al no poder avanzar, el foco va al primer error en orden del DOM: si no, quien no ve no se
// entera de que se quedo donde estaba.
export function focusFirstError(scope: HTMLElement | null): void {
  const target: HTMLElement | null | undefined =
    scope?.querySelector<HTMLElement>(ERROR_TARGET_SELECTOR)
  if (!target) return

  const focusable: HTMLElement | null = target.matches(OPTION_GROUP_SELECTOR)
    ? target.querySelector<HTMLElement>(FIRST_OPTION_SELECTOR)
    : target
  focusable?.focus()
}

export function focusStepTitle(scope: HTMLElement | null): void {
  scope?.querySelector<HTMLElement>(STEP_TITLE_SELECTOR)?.focus()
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
