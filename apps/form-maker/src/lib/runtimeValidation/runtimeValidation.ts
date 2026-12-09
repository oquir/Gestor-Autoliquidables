import type { z } from 'zod'
import type {
  ExportedField,
  ExportedGroupCheck,
  ExportedRepeatableGroup,
} from '../../types/exportForm'
import type {
  RuntimeContext,
  RuntimeIssue,
  RuntimeModel,
  RuntimeScope,
  RuntimeSnapshot,
  RuntimeValidationOptions,
  RuntimeValues,
  ValidationResult,
} from '../../types/formRuntime'
import type { GroupCheckResult } from '../../types/groupCheck'
import type { ScriptRunResult } from '../../types/scriptRuntime'
import { isPresentationalField } from '../fieldKind/fieldKind'
import { dedupeIssues, groupColumns } from '../formRuntime/formRuntime.utils'
import { coerceValues, runFieldScript } from '../scriptRuntime/scriptRuntime'
import { firstZodMessage, hydrateFieldSchemas } from '../zodHydrate/zodHydrate'
import {
  checkKey,
  coerceValue,
  effectiveSchemaSource,
  fieldKey,
  isEmptyValue,
} from './runtimeValidation.utils'

// Valida contra los schemas hidratados. errors: lo que lleno mal el usuario; issues: lo que esta
// mal en el formulario. skipRequired (solo el simulador) deja pasar los vacios: lo lleno se sigue
// validando, y las comprobaciones de grupo tambien.
export function validateRuntime(
  model: RuntimeModel,
  snapshot: RuntimeSnapshot,
  context?: RuntimeContext,
  options: RuntimeValidationOptions = {},
): ValidationResult {
  const skipRequired: boolean = options.skipRequired ?? false
  const groupFields: ExportedField[] = [...model.groupFields.values()].flat()
  const { schemas, issues } = hydrateFieldSchemas([...model.rootFields, ...groupFields])
  const errors: Record<string, string> = {}

  collectErrors(model.rootFields, snapshot.root, schemas, errors, skipRequired)

  for (const [groupId, fields] of model.groupFields) {
    ;(snapshot.groups[groupId] ?? []).forEach((scope, index) => {
      collectErrors(fields, scope, schemas, errors, skipRequired, groupId, index)
    })
  }

  const checkIssues: RuntimeIssue[] = collectCheckErrors(model, snapshot, errors, context)

  return {
    errors,
    issues: dedupeIssues([...issues, ...snapshot.issues, ...cycleIssues(snapshot), ...checkIssues]),
  }
}

// Ambito de una comprobacion: root con las columnas del grupo como arrays. Desde snapshot.groups
// (tercera pasada) y no de root.values (primera): una calculada daria otro numero.
function buildCheckScope(
  model: RuntimeModel,
  root: RuntimeValues,
  groups: Record<string, RuntimeScope[]>,
): RuntimeValues {
  const values: Record<string, RuntimeValues[]> = {}

  for (const [groupId, scopes] of Object.entries(groups)) {
    values[groupId] = scopes.map((scope) => scope.values)
  }

  return coerceValues({ ...root, ...groupColumns(model, values) }, model)
}

// Falso reprueba, verdadero pasa. Si el script revienta o no devuelve nada es error del formulario:
// se reporta y deja pasar.
function runGroupCheck(
  check: ExportedGroupCheck,
  prelude: string,
  values: RuntimeValues,
  context?: RuntimeContext,
): GroupCheckResult {
  const run: ScriptRunResult = runFieldScript(
    check.script.compiled,
    prelude,
    values,
    undefined,
    0,
    context,
  )

  if (run.error) return { failed: false, error: run.error }
  if (run.value === undefined) {
    return { failed: false, error: 'La comprobación no devolvió ningún valor.' }
  }

  return { failed: !run.value, error: null }
}

// Aparte de los campos: comparan la columna entera con un solo ambito comun.
function collectCheckErrors(
  model: RuntimeModel,
  snapshot: RuntimeSnapshot,
  errors: Record<string, string>,
  context?: RuntimeContext,
): RuntimeIssue[] {
  const groups: ExportedRepeatableGroup[] = [...model.groupsById.values()].filter(
    (group) => (group.checks?.length ?? 0) > 0,
  )
  if (groups.length === 0) return []

  const values: RuntimeValues = buildCheckScope(model, snapshot.root.values, snapshot.groups)
  const issues: RuntimeIssue[] = []

  for (const group of groups) {
    // Lo que llega en el export ya viene filtrado: una comprobacion apagada no se exporta.
    for (const check of group.checks ?? []) {
      const result: GroupCheckResult = runGroupCheck(check, model.prelude, values, context)

      if (result.error) {
        issues.push({
          kind: 'script',
          field: check.label || group.title,
          message: `La comprobación «${check.label || group.title}» no se pudo evaluar: ${result.error}`,
        })
        continue
      }

      if (result.failed) errors[checkKey(group.groupId, check.id)] = check.message
    }
  }

  return issues
}

function collectErrors(
  fields: ExportedField[],
  scope: RuntimeScope,
  schemas: Map<string, z.ZodType>,
  errors: Record<string, string>,
  skipRequired: boolean,
  groupId?: string,
  index?: number,
): void {
  for (const field of fields) {
    // Un campo presentacional no tiene valor que validar, y el export ni siquiera le pone schema.
    if (isPresentationalField(field.type)) continue
    // Un campo oculto no se renderiza ni se valida: es la precedencia del contrato.
    if (!scope.visible[field.name]) continue

    // El schema se elige con los valores del scope: las variantes condicionales dependen de lo que
    // observan.
    const source: string | undefined = effectiveSchemaSource(field, scope.values)
    if (source === undefined) continue

    const schema: z.ZodType | undefined = schemas.get(source)
    if (!schema) continue

    const value: unknown = coerceValue(field, scope.values[field.name])
    if (skipRequired && isEmptyValue(value)) continue

    const result = schema.safeParse(value)
    if (!result.success) {
      errors[fieldKey(field.name, groupId, index)] = firstZodMessage(result.error)
    }
  }
}

function cycleIssues(snapshot: RuntimeSnapshot): RuntimeIssue[] {
  if (!snapshot.cycle) return []

  return [
    {
      kind: 'cycle',
      message: `Dependencia circular entre: ${snapshot.cycle.join(', ')}. Esos campos no se calculan.`,
    },
  ]
}
