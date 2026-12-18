export const ICON_BUTTON_CLASSES: string =
  'flex items-center justify-center rounded-md border border-border p-1.5 text-fg-muted hover:cursor-pointer hover:border-border-strong hover:text-fg'

// Mismo tono que la franja de aviso: prendido se nota que el simulador no exige obligatorios.
export const ICON_BUTTON_ACTIVE_CLASSES: string =
  'flex items-center justify-center rounded-md border border-warning-border bg-warning-surface p-1.5 text-warning hover:cursor-pointer'

// isolate: el area de toque de la X (touch-target, z-index -1) queda encima del fondo de la franja.
export const SKIP_REQUIRED_BANNER_CLASSES: string =
  'isolate flex shrink-0 items-center gap-2 border-b border-warning-border bg-warning-surface px-4 py-2 text-xs font-medium text-warning sm:px-6'

// touch-target agranda el area tactil sin cambiar el tamano visible.
export const SKIP_REQUIRED_BANNER_CLOSE_CLASSES: string =
  'touch-target flex shrink-0 items-center justify-center rounded-md p-1 text-warning hover:cursor-pointer hover:bg-warning/10'

// La fecha simulada no es un aviso como el de obligatorios: va en el tono de marca y no en amarillo.
export const DATE_BUTTON_ACTIVE_CLASSES: string =
  'flex items-center justify-center rounded-md border border-brand-border bg-brand-surface p-1.5 text-brand-fg hover:cursor-pointer'

// Sin boton de cerrar: mientras la fecha no sea la real, la franja se queda a la vista.
export const SIMULATED_DATE_BANNER_CLASSES: string =
  'isolate flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1 border-b border-brand-border bg-brand-surface px-4 py-2 text-xs font-medium text-brand-fg sm:px-6'

// 16 px con dedo (Safari hace zoom en un input mas chico); color-scheme para el calendario nativo.
export const SIMULATED_DATE_INPUT_CLASSES: string =
  'rounded-md border border-border bg-field px-2 py-1 text-xs text-fg outline-none focus:border-brand-border pointer-coarse:text-base dark:[color-scheme:dark]'

export const SIMULATED_DATE_RESET_CLASSES: string =
  'touch-target shrink-0 rounded-md px-2 py-1 font-medium underline hover:cursor-pointer hover:bg-brand/10'

export const EXIT_BUTTON_CLASSES: string =
  'press flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-border px-3 py-1.5 text-xs font-medium text-fg-soft hover:cursor-pointer hover:border-border-strong'

// Capa de inspeccion.
export const INSPECT_BUTTON_ACTIVE_CLASSES: string =
  'flex items-center justify-center rounded-md border border-border-strong bg-surface-sunken p-1.5 text-fg-strong hover:cursor-pointer'
