import type { CanvasRow, RepeatableGroup } from '../types'

// Zustand compara por identidad (useSyncExternalStore): un [] nuevo en un selector dispara un bucle
// de renders. Vacios compartidos: nunca un [] literal en un selector.
export const NO_ROWS: CanvasRow[] = []
export const NO_GROUPS: RepeatableGroup[] = []
// La seleccion vacia, por lo mismo: un [] nuevo en cada limpieza redibujaria todas las filas.
export const NO_SELECTION: string[] = []
