import type { z } from 'zod'
import type {
  ExportedField,
  ExportedGroupCheck,
  ExportedRepeatableGroup,
} from '../../../types/formSchema'
import type {
  RuntimeContext,
  RuntimeIssue,
  RuntimeModel,
  RuntimeScope,
  RuntimeSnapshot,
  RuntimeValues,
  ValidationResult,
} from '../../../types/formRuntime'
import type { GroupCheckResult } from '../../../types/groupCheck'
import type { ScriptRunResult } from '../../../types/scriptRuntime'
import { isPresentationalField } from '../fieldKind/fieldKind'
import { dedupeIssues, groupColumns } from '../formRuntime/formRuntime.utils'
import { coerceValues, runFieldScript } from '../scriptRuntime/scriptRuntime'
import { firstZodMessage, hydrateFieldSchemas } from '../zodHydrate/zodHydrate'
import { checkKey, coerceValue, effectiveSchemaSource, fieldKey } from './runtimeValidation.utils'

// Valida todo el formulario contra los schemas de Zod hidratados desde el export.
// Devuelve dos cosas distintas: `errors` es lo que el usuario hizo mal llenando el formulario,
// `issues` es lo que esta mal en el formulario en si (un schema que no compila, un ciclo).
//
// `only` limita los errores a esas claves (las de fieldKey y checkKey). Es para quien valida en cada
// tecla y solo muestra lo revelado: cada campo que reprueba arma un ZodError, que es un Error con su
// traza de pila, y validar los 75 campos por pulsacion para tirar casi todo era lo que trababa la
// escritura en un PC lento (docs/Rendimiento.md). Los avisos (`issues`) salen completos igual.
export function validateRuntime(
  model: RuntimeModel,
  snapshot: RuntimeSnapshot,
  context?: RuntimeContext,
  only?: ReadonlySet<string>,
): ValidationResult {
  const groupFields: ExportedField[] = [...model.groupFields.values()].flat()
  const { schemas, issues } = hydrateFieldSchemas([...model.rootFields, ...groupFields])
  const errors: Record<string, string> = {}

  collectErrors(model.rootFields, snapshot.root, schemas, errors, only)

  for (const [groupId, fields] of model.groupFields) {
    ;(snapshot.groups[groupId] ?? []).forEach((scope, index) => {
      collectErrors(fields, scope, schemas, errors, only, groupId, index)
    })
  }

  const checkIssues: RuntimeIssue[] = collectCheckErrors(model, snapshot, errors, context, only)

  return {
    errors,
    issues: dedupeIssues([...issues, ...snapshot.issues, ...cycleIssues(snapshot), ...checkIssues]),
  }
}

// El ambito en el que corre una comprobacion: el root con las columnas del grupo aplanadas a
// arrays, que es lo que hace que sum({ingresos_gravados}) tenga algo que sumar.
//
// Las columnas se arman desde snapshot.groups y no desde snapshot.root.values, que ya trae unas.
// No son las mismas: resolveRuntime mete en el root las de la PRIMERA pasada, y las definitivas son
// las de la tercera. Para una columna que el usuario teclea da igual, pero sumar una calculada por
// la copia vieja daria un numero distinto al que se ve en pantalla.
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

// Falso reprueba, verdadero pasa. Los dos casos raros -- que el script reviente o que no devuelva
// nada -- se tratan igual y a proposito: son un error del formulario, no del contribuyente, asi que
// se reportan como issue y dejan pasar. Bloquear a alguien por un bug del autor lo deja encerrado
// en el paso sin nada que pueda corregir.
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

// Las comprobaciones de grupo van aparte del recorrido de campos porque no miran un valor: comparan
// la columna entera contra el resto del formulario, asi que necesitan un solo ambito comun y no uno
// por repeticion. El ambito se arma una vez para todas: montarlo aplana cada columna del grupo.
function collectCheckErrors(
  model: RuntimeModel,
  snapshot: RuntimeSnapshot,
  errors: Record<string, string>,
  context?: RuntimeContext,
  only?: ReadonlySet<string>,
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

      // Las comprobaciones corren siempre, aunque su clave no este en `only`: son pocas y sus
      // avisos tienen que salir completos.
      const key: string = checkKey(group.groupId, check.id)
      if (result.failed && (!only || only.has(key))) errors[key] = check.message
    }
  }

  return issues
}

function collectErrors(
  fields: ExportedField[],
  scope: RuntimeScope,
  schemas: Map<string, z.ZodType>,
  errors: Record<string, string>,
  only?: ReadonlySet<string>,
  groupId?: string,
  index?: number,
): void {
  for (const field of fields) {
    // Un campo presentacional no tiene valor que validar, y el export ni siquiera le pone schema.
    if (isPresentationalField(field.type)) continue
    // Un campo oculto no se renderiza ni se valida: es la precedencia del contrato.
    if (!scope.visible[field.name]) continue

    const key: string = fieldKey(field.name, groupId, index)
    if (only && !only.has(key)) continue

    // El schema se elige con los valores del scope, no con el nombre del campo: uno con variantes
    // condicionales valida distinto segun lo que haya en el campo que observa.
    const source: string | undefined = effectiveSchemaSource(field, scope.values)
    if (source === undefined) continue

    const schema: z.ZodType | undefined = schemas.get(source)
    if (!schema) continue

    const result = schema.safeParse(coerceValue(field, scope.values[field.name]))
    if (!result.success) errors[key] = firstZodMessage(result.error)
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
