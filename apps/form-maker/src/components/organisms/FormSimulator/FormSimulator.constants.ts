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

export const EXIT_BUTTON_CLASSES: string =
  'press flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-border px-3 py-1.5 text-xs font-medium text-fg-soft hover:cursor-pointer hover:border-border-strong'
