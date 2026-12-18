import { fieldRefs, planDerivedFields } from '../../../../lib/runtimeDerived/runtimeDerived.utils'
import type { DerivedPlan } from '../../../../lib/runtimeDerived/runtimeDerived.types'
import { fieldKey } from '../../../../lib/runtimeValidation/runtimeValidation.utils'
import type {
  ExportedField,
  RuntimeIssue,
  RuntimeModel,
  RuntimeScope,
  RuntimeSnapshot,
} from '../../../../types'
import type { CalculatedRow, CalculatedStatus } from './PreviewCalculations.types'

export function buildRows(
  model: RuntimeModel,
  snapshot: RuntimeSnapshot,
  issues: RuntimeIssue[],
  errors: Record<string, string>,
): CalculatedRow[] {
  const byField: Map<string, RuntimeIssue[]> = new Map()

  // Las issues llegan deduplicadas y sin alcance de grupo: se agrupan por nombre de campo.
  for (const issue of issues) {
    if (!issue.field) continue
    byField.set(issue.field, [...(byField.get(issue.field) ?? []), issue])
  }

  const rows: CalculatedRow[] = []

  const pushScope = (
    fields: ExportedField[],
    scope: RuntimeScope,
    scopeName: string,
    groupId?: string,
    index?: number,
  ): void => {
    const byName: Map<string, ExportedField> = new Map(fields.map((field) => [field.name, field]))
    const plan: DerivedPlan = planDerivedFields(fields)
    // Los del ciclo quedan fuera de order: se listan al final
    const names: string[] = [...plan.order, ...(plan.cycle ?? [])]

    for (const name of names) {
      const field: ExportedField | undefined = byName.get(name)
      if (!field) continue

      const value: unknown = scope.values[name]
      const fieldIssues: RuntimeIssue[] = byField.get(name) ?? []
      const inCycle: boolean = plan.cycle !== null && plan.cycle.includes(name)
      const validationError: string | undefined = errors[fieldKey(name, groupId, index)]
      const detail: string | undefined =
        fieldIssues[0]?.message ??
        (inCycle ? 'Dependencia circular: este campo no se calcula.' : validationError)
      const status: CalculatedStatus =
        detail !== undefined ? 'issue' : value === undefined ? 'undefined' : 'ok'

      rows.push({
        key: fieldKey(name, groupId, index),
        scope: scopeName,
        name,
        label: field.label,
        reads: [...new Set(fieldRefs(field))],
        valueText: formatValue(value),
        status,
        detail,
      })
    }
  }

  pushScope(model.rootFields, snapshot.root, 'Formulario')

  for (const [groupId, fields] of model.groupFields) {
    const title: string = model.groupsById.get(groupId)?.title ?? groupId
    const repetitions: RuntimeScope[] = snapshot.groups[groupId] ?? []

    repetitions.forEach((scope, position) => {
      pushScope(fields, scope, `${title} · fila ${position + 1}`, groupId, position)
    })
  }

  return rows
}

export function formatValue(value: unknown): string {
  if (value === undefined) return 'undefined'
  if (typeof value === 'string') return value === '' ? '""' : value
  if (value === null || typeof value !== 'object') return String(value)

  return JSON.stringify(value) ?? String(value)
}
