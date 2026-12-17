import { ENTER_POP_CLASSES } from '../../../../constants'

export type ResultTab = 'payload' | 'values' | 'errors' | 'calculations'

export interface ResultTabItem {
  tab: ResultTab
  label: string
}

export const MAIN_TABS: ResultTabItem[] = [
  { tab: 'payload', label: 'Payload' },
  { tab: 'values', label: 'Valores' },
]

export const DIAGNOSTIC_TABS: ResultTabItem[] = [
  { tab: 'errors', label: 'Errores' },
  { tab: 'calculations', label: 'Cálculos' },
]

export const MAIN_TABS_CLASSES: string =
  'flex gap-1 rounded-lg border border-border-subtle bg-surface p-1'

export const MAIN_TAB_BASE_CLASSES: string =
  'rounded-md px-4 py-2 text-sm font-medium transition-colors'

export const MAIN_TAB_ACTIVE_CLASSES: string = 'bg-surface-raised text-fg-strong shadow-sm'

export const MAIN_TAB_INACTIVE_CLASSES: string = 'text-fg-muted hover:text-fg-strong'

export const DIVIDER_CLASSES: string = 'mx-2 h-6 w-px self-center bg-border'

export const MORE_BUTTON_BASE_CLASSES: string =
  'flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-sm font-medium transition-colors hover:bg-surface-raised'

export const MORE_BUTTON_ACTIVE_CLASSES: string = 'font-semibold text-brand-strong'

export const MORE_BUTTON_INACTIVE_CLASSES: string = 'text-fg-muted hover:text-fg-strong'

export const MENU_CLASSES: string = `absolute right-0 top-full z-50 mt-1.5 flex w-40 origin-top-right flex-col rounded-lg border border-border bg-surface py-1 shadow-xl dark:bg-surface-raised ${ENTER_POP_CLASSES}`

export const MENU_ITEM_BASE_CLASSES: string =
  'flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:cursor-pointer'

export const MENU_ITEM_ACTIVE_CLASSES: string = 'font-semibold text-brand-strong'

export const MENU_ITEM_INACTIVE_CLASSES: string =
  'text-fg hover:bg-surface-raised dark:hover:bg-surface-inset'
