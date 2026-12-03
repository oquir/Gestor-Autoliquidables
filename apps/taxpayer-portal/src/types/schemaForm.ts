import type { CatalogOption } from './catalog'
import type { ExportedField, ExportedRow, ExportedTooltip } from './formSchema'
import type { RuntimeModel, RuntimeSnapshot, RuntimeValues } from './formRuntime'

// Lo que el renderer necesita para dibujar, armado por el proceso; NADA aca puede nombrar ICA.
export interface SchemaFormApi {
  model: RuntimeModel
  snapshot: RuntimeSnapshot
  errors: Record<string, string>
  // Se revelan por clave, no de golpe.
  revealed: Record<string, boolean>
  setValue: (name: string, value: unknown, groupId?: string, index?: number) => void
  addGroupItem: (groupId: string) => void
  removeGroupItem: (groupId: string, index: number) => void
  // El renderer no sabe que catalogos existen: pregunta por el campo y recibe opciones.
  optionsFor: (field: ExportedField, scopeValues: RuntimeValues) => CatalogOption[]
}

// Los ids de un campo, unicos por repeticion del grupo: el control, su etiqueta y su error.
export interface SchemaFieldIds {
  input: string
  label: string
  error: string
}

// Lo que liga un control con su error para el lector de pantalla. Vacio sin error a la vista.
export interface SchemaErrorAttributes {
  'aria-invalid'?: true
  'aria-describedby'?: string
}

// Las filas de un paso agrupadas: sueltas en una grilla, las de un grupo repetible en su propio bloque.
export type SchemaBlock =
  { kind: 'rows'; rows: ExportedRow[] } | { kind: 'group'; groupId: string; rows: ExportedRow[] }

// Lo que recibe un campo del renderer, ya resuelto en su ambito por quien lo dibuja. El scope entero
// es un objeto nuevo en cada tecla: recibirlo rompia el memo y redibujaba todos los campos del paso
// por cada letra (docs/Rendimiento.md).
export interface SchemaFieldProps {
  field: ExportedField
  value: unknown
  visible: boolean
  disabled: boolean
  computed: boolean
  clamped: boolean
  required: boolean
  options: CatalogOption[]
  // Si existe una etiqueta externa que apunta aca, el campo no dibuja la suya.
  externalLabel: string | undefined
  // La ayuda del campo al que apunta una etiqueta externa: se dibuja junto a esa etiqueta.
  linkedTooltip: ExportedTooltip | undefined
  error: string | undefined
  // El grupo y la repeticion, si el campo esta en uno: dicen donde escribe y hacen unicos sus ids.
  groupId: string | undefined
  itemIndex: number | undefined
  // Estable entre teclas (useCallback en el hook): con ella el campo arma su propio onChange.
  setValue: SchemaFormApi['setValue']
}
