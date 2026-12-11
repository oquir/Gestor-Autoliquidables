import { z } from 'zod'
import { DATE_FORMAT_IDS } from '../../constants/dateFormats'
import { safeHref } from '../richText/richText.utils'
import { DRAFT_SCHEMA_VERSION } from './persistence.constants'

// Forma del borrador; ademas sanea (tercer paso de safeHref): un borrador se puede manipular desde
// las devtools.

const richTextLeafSchema = z
  .object({
    text: z.string(),
    bold: z.boolean().optional(),
    italic: z.boolean().optional(),
    underline: z.boolean().optional(),
    href: z.string().optional(),
  })
  .transform((leaf) => ({ ...leaf, href: safeHref(leaf.href) }))

const richTextContentSchema = z.array(
  z.object({
    type: z.literal('paragraph'),
    children: z.array(richTextLeafSchema),
  }),
)

const dateBoundSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('today') }),
  z.object({ kind: z.literal('fixed'), date: z.string() }),
  z.object({
    kind: z.literal('relative'),
    amount: z.number(),
    unit: z.enum(['days', 'months', 'years']),
    direction: z.enum(['past', 'future']),
  }),
])

const fieldValidationRulesSchema = z.object({
  required: z.boolean().optional(),
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  pattern: z.string().optional(),
  message: z.string().optional(),
  minDate: dateBoundSchema.optional(),
  maxDate: dateBoundSchema.optional(),
})

const fieldStylesSchema = z.object({
  customCss: z.string().optional(),
  marginTop: z.string().optional(),
  marginBottom: z.string().optional(),
  backgroundColor: z.string().optional(),
  textColor: z.string().optional(),
})

const fieldOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
})

const fieldFileConfigSchema = z.object({
  acceptedFormats: z.array(z.string()),
  maxSizeMB: z.number(),
})

const fieldTooltipSchema = z.object({
  content: richTextContentSchema,
  position: z.enum(['top', 'bottom', 'left', 'right']),
  customCss: z.string().optional(),
})

const fieldConditionSchema = z.object({
  fieldId: z.string(),
  operator: z.enum([
    'equals',
    'notEquals',
    'greaterThan',
    'lessThan',
    'startsWith',
    'endsWith',
    'contains',
    'matches',
    'in',
    'isEmpty',
    'isNotEmpty',
    'isTruthy',
    'isFalsy',
  ]),
  value: z.union([z.string(), z.number(), z.boolean()]).optional(),
})

// Sin esta rama los overrides se perderian sin aviso (z.object descarta lo no declarado).
const fieldValidationsSchema = fieldValidationRulesSchema.extend({
  overrides: z
    .array(
      z.object({
        id: z.string(),
        when: fieldConditionSchema,
        validations: fieldValidationRulesSchema,
      }),
    )
    .optional(),
})

const ruleEffectSchema = z.discriminatedUnion('kind', [
  z.object({ id: z.string(), kind: z.literal('script'), source: z.string() }),
  z.object({
    id: z.string(),
    kind: z.literal('constant'),
    value: z.union([z.string(), z.number(), z.boolean()]),
  }),
])

const fieldRuleSchema = z.object({
  id: z.string(),
  label: z.string().optional(),
  matchAll: z.boolean(),
  when: z.array(fieldConditionSchema.extend({ id: z.string() })),
  effects: z.array(ruleEffectSchema),
})

// dependencies, typeScript y formula ya no se declaran: se pierden solos al volver a guardar.
const fieldLogicSchema = z.object({
  script: z.string().optional(),
  rules: z.array(fieldRuleSchema).optional(),
})

// idConcepto solo numero: un 0 o un decimal lo reporta la revision; exigir mas tiraria el borrador
// entero.
const apiBindingSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('mapped'), path: z.string() }),
  z.object({ kind: z.literal('excluded') }),
  z.object({ kind: z.literal('concept'), idConcepto: z.number().optional() }),
  z.object({ kind: z.literal('attachment'), idTipoDocumentoAdjunto: z.number().optional() }),
])

const fieldDataSourceSchema = z.object({
  catalog: z.string(),
  dependsOn: z.string().optional(),
  fills: z
    .array(z.object({ column: z.enum(['id', 'label', 'code', 'tarifa']), field: z.string() }))
    .optional(),
})

const canvasFieldSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  type: z.string(),
  label: z.string(),
  colStart: z.number().optional(),
  colSpan: z.number(),
  validations: fieldValidationsSchema,
  styles: fieldStylesSchema,
  logic: fieldLogicSchema,
  title: z.string().optional(),
  options: z.array(fieldOptionSchema).optional(),
  fileConfig: fieldFileConfigSchema.optional(),
  alwaysDisabled: z.boolean().optional(),
  forceDisabled: z.boolean().optional(),
  enableWhen: fieldConditionSchema.optional(),
  visibleWhen: fieldConditionSchema.optional(),
  apiBinding: apiBindingSchema.optional(),
  dataSource: fieldDataSourceSchema.optional(),
  labelFor: z.string().optional(),
  content: richTextContentSchema.optional(),
  tooltip: fieldTooltipSchema.optional(),
  // Sin esta linea el redondeo se perderia al recargar (z.object).
  rounding: z.boolean().optional(),
  formatted: z.boolean().optional(),
  allowsNegative: z.boolean().optional(),
  decimals: z.number().optional(),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  placeholder: z.string().optional(),
  suggestions: z.array(z.string()).optional(),
  phoneKind: z.enum(['celular', 'fijo', 'fax']).optional(),
  inlineOptions: z.boolean().optional(),
  dateRange: z.boolean().optional(),
  includesTime: z.boolean().optional(),
  dateFormat: z.enum(DATE_FORMAT_IDS).optional(),
})

const rowStylesSchema = z.object({
  customCss: z.string().optional(),
  marginTop: z.string().optional(),
  marginBottom: z.string().optional(),
})

const canvasRowSchema = z.object({
  id: z.string(),
  columns: z.number(),
  fields: z.array(canvasFieldSchema),
  groupId: z.string().optional(),
  styles: rowStylesSchema.optional(),
})

const groupCheckSchema = z.object({
  id: z.string(),
  label: z.string(),
  enabled: z.boolean(),
  script: z.string(),
  message: z.string(),
})

const repeatableGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  title: z.string(),
  min: z.number(),
  max: z.number(),
  arrayPath: z.string().optional(),
  checks: z.array(groupCheckSchema).optional(),
})

const stepSchema = z.object({
  stepId: z.string(),
  title: z.string(),
  subtitle: z.string().optional(),
  hidden: z.boolean().optional(),
  rows: z.array(canvasRowSchema),
  groups: z.array(repeatableGroupSchema).optional(),
})

const setupConfigSchema = z.object({
  isComplete: z.boolean(),
  formType: z
    .enum([
      'industria_comercio',
      'retencion_industria_comercio',
      'autorretencion',
      'rit_inscripcion',
      'rit_actualizacion',
      'rit_cancelacion',
    ])
    .nullable(),
  hasIntroModal: z.boolean(),
  introModalSteps: z.number(),
})

// Version literal: un borrador que no llego a la actual se rechaza, no se carga a medias.
export const draftPayloadSchema = z.object({
  schemaVersion: z.literal(DRAFT_SCHEMA_VERSION),
  formSteps: z.array(stepSchema),
  introModal: z.object({ steps: z.array(stepSchema) }),
  formScript: z.string(),
  setupConfig: setupConfigSchema,
  savedAt: z.string(),
})
