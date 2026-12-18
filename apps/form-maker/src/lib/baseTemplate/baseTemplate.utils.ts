import { v4 as uuidv4 } from 'uuid'
import { GRID_BASE_COLUMNS } from '../../constants/grid'
import type {
  ApiBinding,
  CanvasField,
  CatalogFill,
  FieldCondition,
  FieldDataSource,
  FieldRule,
  FieldValidationOverride,
} from '../../types/field'
import type { CanvasRow } from '../../types/formStructure'
import { supportsRounding } from '../fieldRounding/fieldRounding'
import type {
  FieldSpec,
  NumericDefaults,
  TemplateCondition,
  TemplateRule,
  TemplateValidationOverride,
} from './baseTemplate.types'

export function bindingFor(spec: FieldSpec): ApiBinding | undefined {
  if (spec.path !== undefined) return { kind: 'mapped', path: spec.path }
  if (spec.excluded) return { kind: 'excluded' }

  return undefined
}

function pendingCondition(condition: TemplateCondition | undefined): FieldCondition | undefined {
  if (!condition) return undefined

  return { fieldId: condition.field, operator: condition.operator, value: condition.value }
}

function pendingRules(rules: TemplateRule[] | undefined): FieldRule[] | undefined {
  if (!rules || rules.length === 0) return undefined

  return rules.map((rule) => ({
    id: uuidv4(),
    label: rule.label,
    matchAll: true,
    when: rule.when.map((condition) => ({
      id: uuidv4(),
      fieldId: condition.field,
      operator: condition.operator,
      value: condition.value,
    })),
    effects: [{ id: uuidv4(), kind: 'script' as const, source: rule.script }],
  }))
}

function pendingOverrides(
  overrides: TemplateValidationOverride[] | undefined,
): FieldValidationOverride[] | undefined {
  if (!overrides || overrides.length === 0) return undefined

  return overrides.map((override) => ({
    id: uuidv4(),
    when: {
      fieldId: override.when.field,
      operator: override.when.operator,
      value: override.when.value,
    },
    validations: override.validations,
  }))
}

function resolvePointer(
  condition: FieldCondition | undefined,
  idsByName: Map<string, string>,
): FieldCondition | undefined {
  if (!condition) return undefined

  const targetId: string | undefined = idsByName.get(condition.fieldId)

  return targetId ? { ...condition, fieldId: targetId } : undefined
}

// La plantilla apunta al campo observado por nombre; los uuid solo existen despues de buildRow.
export function resolveTemplateConditions<T extends { rows: CanvasRow[] }>(steps: T[]): T[] {
  const idsByName: Map<string, string> = new Map()

  for (const step of steps) {
    for (const row of step.rows) {
      for (const field of row.fields) idsByName.set(field.name, field.id)
    }
  }

  for (const step of steps) {
    for (const row of step.rows) {
      for (const field of row.fields) {
        field.visibleWhen = resolvePointer(field.visibleWhen, idsByName)
        field.enableWhen = resolvePointer(field.enableWhen, idsByName)

        // Una etiqueta que apunta a un campo inexistente queda suelta, no rota: se desliga.
        if (field.labelFor) field.labelFor = idsByName.get(field.labelFor)

        if (field.dataSource?.dependsOn) {
          const parentId: string | undefined = idsByName.get(field.dataSource.dependsOn)
          field.dataSource = parentId
            ? { ...field.dataSource, dependsOn: parentId }
            : { ...field.dataSource, dependsOn: undefined }
        }

        const source: FieldDataSource | undefined = field.dataSource

        if (source?.fills) {
          const fills: CatalogFill[] = source.fills.flatMap((fill) => {
            const targetId: string | undefined = idsByName.get(fill.field)

            return targetId ? [{ ...fill, field: targetId }] : []
          })

          field.dataSource = { ...source, fills: fills.length > 0 ? fills : undefined }
        }

        if (field.validations.overrides) {
          field.validations.overrides = field.validations.overrides.flatMap((override) => {
            const targetId: string | undefined = idsByName.get(override.when.fieldId)
            return targetId ? [{ ...override, when: { ...override.when, fieldId: targetId } }] : []
          })
        }

        if (field.logic.rules) {
          field.logic.rules = field.logic.rules.map((rule) => ({
            ...rule,
            when: rule.when.flatMap((condition) => {
              const targetId: string | undefined = idsByName.get(condition.fieldId)
              return targetId ? [{ ...condition, fieldId: targetId }] : []
            }),
          }))
        }
      }
    }
  }

  return steps
}

// Prende las propiedades numericas sobre todo el paso, no campo por campo: asi un renglon nuevo no
// las olvida.
// Alcances: formato a todos; redondeo menos roundingExceptions; signo a los number y a
// clampedCalculated; decimales iguales salvo decimalsByField; prefijo $ donde se redondea y sufijo
// de suffixByField en el resto; placeholder y tope de digitos (si no traen uno) a los number que no
// traen placeholder (los calculados no lo muestran nunca: siempre tienen valor).
export function applyNumericDefaults<T extends { rows: CanvasRow[] }>(
  steps: T[],
  defaults: NumericDefaults,
): T[] {
  const skipRounding: Set<string> = new Set(defaults.roundingExceptions)
  const clamped: Set<string> = new Set(defaults.clampedCalculated)

  for (const step of steps) {
    for (const row of step.rows) {
      for (const field of row.fields) {
        if (!supportsRounding(field.type)) continue

        field.formatted = true
        field.decimals = defaults.decimalsByField[field.name] ?? defaults.decimals
        if (!skipRounding.has(field.name)) {
          field.rounding = true
          field.prefix = defaults.moneyPrefix
        }
        field.suffix = defaults.suffixByField[field.name]
        if (field.type === 'number' || clamped.has(field.name)) field.allowsNegative = false
        if (field.type === 'number' && !field.alwaysDisabled && field.placeholder === undefined) {
          field.placeholder = defaults.numberPlaceholder
          field.validations.maxLength ??= defaults.numberMaxLength
        }
      }
    }
  }

  return steps
}

// El CSS libre de todo label que no traiga uno propio, sobre todo el paso como applyNumericDefaults.
export function applyLabelStyles<T extends { rows: CanvasRow[] }>(
  steps: T[],
  customCss: string,
): T[] {
  for (const step of steps) {
    for (const row of step.rows) {
      for (const field of row.fields) {
        if (field.type === 'label' && field.styles.customCss === undefined) {
          field.styles.customCss = customCss
        }
      }
    }
  }

  return steps
}

function greatestCommonDivisor(a: number, b: number): number {
  return b === 0 ? a : greatestCommonDivisor(b, a % b)
}

// Una fila no lleva mas columnas que las que piden sus campos: los anchos se dividen por su maximo
// comun divisor (16 -> 1, 4+4+4+4 -> 1+1+1+1, 10+6 -> 5+3). Solo si la fila esta llena: en una a
// medias reducir estiraria los campos sobre el hueco.
export function buildRow(specs: FieldSpec[], groupId?: string): CanvasRow {
  const spans: number[] = specs.map((spec) => spec.colSpan)
  const total: number = spans.reduce((sum, span) => sum + span, 0)
  const divisor: number = total === GRID_BASE_COLUMNS ? spans.reduce(greatestCommonDivisor, 0) : 1
  const columns: number = GRID_BASE_COLUMNS / divisor
  const fields: CanvasField[] = []
  let colStart = 1

  for (const spec of specs) {
    fields.push({
      id: uuidv4(),
      name: spec.name,
      type: spec.type,
      label: spec.label,
      colStart,
      colSpan: spec.colSpan / divisor,
      validations: {
        ...(spec.required ? { required: true } : {}),
        ...(spec.min === undefined ? {} : { min: spec.min }),
        ...(spec.pattern === undefined ? {} : { pattern: spec.pattern }),
        ...(spec.message === undefined ? {} : { message: spec.message }),
        ...(spec.validationOverrides === undefined
          ? {}
          : { overrides: pendingOverrides(spec.validationOverrides) }),
      },
      styles: {},
      logic: { script: spec.script, rules: pendingRules(spec.rules) },
      alwaysDisabled: spec.alwaysDisabled,
      forceDisabled: spec.forceDisabled,
      apiBinding: bindingFor(spec),
      visibleWhen: pendingCondition(spec.visibleWhen),
      enableWhen: pendingCondition(spec.enableWhen),
      dataSource: spec.dataSource,
      labelFor: spec.labelFor,
      inlineOptions: spec.inlineOptions,
      placeholder: spec.placeholder,
    })

    colStart += spec.colSpan / divisor
  }

  return { id: uuidv4(), columns, fields, groupId }
}
