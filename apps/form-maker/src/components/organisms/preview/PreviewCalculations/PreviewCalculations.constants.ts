import type { CalculatedStatus } from './PreviewCalculations.types'

export const ROW_BORDER_CLASSES: Record<CalculatedStatus, string> = {
  ok: 'border-border',
  undefined: 'border-warning-border bg-warning-surface',
  issue: 'border-danger-border bg-danger-surface',
}

export const VALUE_CLASSES: Record<CalculatedStatus, string> = {
  ok: 'text-fg-soft',
  undefined: 'text-warning',
  issue: 'text-danger',
}

export const BADGE_CLASSES: Record<Exclude<CalculatedStatus, 'ok'>, string> = {
  undefined: 'text-warning',
  issue: 'text-danger',
}

export const BADGE_LABELS: Record<Exclude<CalculatedStatus, 'ok'>, string> = {
  undefined: 'sin valor',
  issue: 'error',
}
