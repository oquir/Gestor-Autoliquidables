import type {
  CatalogFill,
  ConditionOperator,
  FieldFileConfig,
  FieldOption,
  FieldValidationRules,
} from '../../types/field'
import type { RichTextContent } from '../../types/richText'

export interface TemplateCondition {
  field: string
  operator: ConditionOperator
  value?: string | number | boolean
}

export interface TemplateValidationOverride {
  when: TemplateCondition
  validations: FieldValidationRules
}

export interface TemplateRule {
  label?: string
  when: TemplateCondition[]
  script: string
}

export interface FieldSpec {
  name: string
  type: string
  label: string
  colSpan: number
  path?: string
  excluded?: boolean
  // Adjunto del RIT con su idTipoDocumentoAdjunto; null es adjunto sin id (la revision bloquea hasta
  // escribirlo).
  attachment?: number | null
  required?: boolean
  min?: number
  pattern?: string
  // Solo se muestra cuando falla el patron: buildZodSchema lo cuelga del .regex().
  message?: string
  validationOverrides?: TemplateValidationOverride[]
  script?: string
  alwaysDisabled?: boolean
  // Solo tiene efecto junto a alwaysDisabled: apaga el control entero en vez de dejarlo en lectura.
  forceDisabled?: boolean
  visibleWhen?: TemplateCondition
  enableWhen?: TemplateCondition
  rules?: TemplateRule[]
  dataSource?: TemplateDataSource
  // El campo al que rotula, por nombre (resolveTemplateConditions lo traduce a id). Solo en type
  // label.
  labelFor?: string
  inlineOptions?: boolean
  // Los number sin uno propio toman NumericDefaults.numberPlaceholder.
  placeholder?: string
  // Opciones escritas a mano: solo en un campo excluido y sin dataSource (allowsManualOptions).
  options?: FieldOption[]
  // El texto de un rich_text.
  content?: RichTextContent
  fileConfig?: FieldFileConfig
}

// Reglas numericas con alcance propio: el redondeo nombra a los excluidos y el signo a los
// calculados incluidos; el prefijo reusa la lista del redondeo.
export interface NumericDefaults {
  roundingExceptions: string[]
  clampedCalculated: string[]
  decimals: number
  decimalsByField: Record<string, number>
  moneyPrefix: string
  suffixByField: Record<string, string>
  numberPlaceholder: string
}

// Como FieldDataSource pero por nombre: los uuid existen recien despues de buildRow.
export interface TemplateDataSource {
  catalog: string
  dependsOn?: string
  fills?: CatalogFill[]
}
