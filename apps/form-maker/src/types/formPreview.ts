import type { CatalogBank } from './catalog'
import type {
  PreviewState,
  RuntimeIssue,
  RuntimeModel,
  RuntimeSnapshot,
  RuntimeValidationOptions,
} from './formRuntime'

// Lo que la vista del simulador le pide al motor y no viene en el export. today: AAAA/MM/DD; sin
// ella, la fecha real.
export interface FormPreviewOptions extends RuntimeValidationOptions {
  today?: string | null
}

// Ids de un campo del simulador. Unicos por repeticion de un grupo: con el nombre solo, la etiqueta
// de cada repeticion apuntaba al campo de la primera.
export interface PreviewFieldIds {
  input: string
  label: string
  error: string
}

// Lo que liga un control con su error para el lector de pantalla. Vacio si el campo no tiene error
// a la vista.
export interface PreviewErrorAttributes {
  'aria-invalid'?: true
  'aria-describedby'?: string
}

// Lo que paso al pedir avanzar en el simulador. blocked lleva cuantas cosas del paso faltan por
// corregir; closed es terminar el modal de entrada.
export type PreviewAdvanceOutcome =
  | { kind: 'moved' }
  | { kind: 'submitted' }
  | { kind: 'closed' }
  | { kind: 'blocked'; errorCount: number }

export interface FormPreviewApi {
  model: RuntimeModel
  // Hace las veces del endpoint de catalogos del consumidor.
  catalogBank: CatalogBank
  state: PreviewState
  snapshot: RuntimeSnapshot
  errors: Record<string, string>
  issues: RuntimeIssue[]
  payload: Record<string, unknown>
  revealed: Record<string, boolean>
  setValue: (name: string, value: unknown, groupId?: string, index?: number) => void
  addGroupItem: (groupId: string) => void
  removeGroupItem: (groupId: string, index: number) => void
  // true si esas claves quedaron sin errores.
  validateKeys: (keys: string[]) => boolean
  reset: () => void
}
