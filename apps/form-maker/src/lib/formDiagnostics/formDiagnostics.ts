import type { CanvasField } from '../../types/field'
import type { DiagnoseFormInput, FormProblem } from '../../types/formDiagnostics'
import type { SchemaNode } from '../../types/payloadSchema'
import type { FormType } from '../../types/setup'
import { attachmentOwners } from '../fieldAttachment/fieldAttachment'
import { conceptOwners } from '../fieldConcept/fieldConcept'
import { isRitFormType } from '../formType/formType'
import { payloadSchemaFor } from '../payloadSchema/payloadSchema'
import type { LocatedItems, PreludeCheck, ProblemDraft } from './formDiagnostics.types'
import {
  attachmentProblems,
  checkPrelude,
  conceptProblems,
  conditionPatternProblems,
  cycleProblems,
  destinationProblems,
  fieldCssProblems,
  groupCheckProblems,
  locateItems,
  mappingProblems,
  patternProblems,
  ritFormProblems,
  rowCssProblems,
  scriptProblems,
} from './formDiagnostics.utils'

// Revision antes de exportar: junta lo que los editores avisan por separado y lo que nadie revisaba
// (regex de pattern y matches, scripts de efectos). Error: roto, bloquea. Aviso: puede ser a
// proposito. ⚠ tipo y cobertura quedan fuera a proposito. No arrastra nada del simulador.

export function diagnoseForm(input: DiagnoseFormInput): FormProblem[] {
  const items: LocatedItems = locateItems(input)
  // Los mismos nombres que buildFormExport: cada {{x}} se juzga como se va a compilar.
  const knownNames: Set<string> = new Set(items.fields.map((located) => located.field.name))
  const prelude: PreludeCheck = checkPrelude(input.formScript)
  const fields: CanvasField[] = items.fields.map((located) => located.field)
  const owners: Map<number, CanvasField[]> = conceptOwners(fields)
  const attachments: Map<number, CanvasField[]> = attachmentOwners(fields)
  const formType: FormType | null = input.formType ?? null
  const isRit: boolean = isRitFormType(formType)
  const schema: SchemaNode = payloadSchemaFor(formType)

  const drafts: ProblemDraft[] = [
    ...prelude.problems,
    ...items.fields.flatMap((located) => [
      ...scriptProblems(located, knownNames, prelude.prelude),
      ...patternProblems(located),
      ...conditionPatternProblems(located),
      ...mappingProblems(located, schema),
      ...destinationProblems(located, isRit),
      ...conceptProblems(located, owners),
      ...attachmentProblems(located, attachments),
      ...fieldCssProblems(located),
    ]),
    ...items.rows.flatMap((located) => rowCssProblems(located)),
    ...items.groups.flatMap((located) => groupCheckProblems(located, knownNames, prelude.prelude)),
    ...cycleProblems(items.fields),
    ...(isRit ? ritFormProblems(items) : []),
  ]

  // Errores primero; dentro de cada gravedad queda el orden del formulario.
  const ordered: ProblemDraft[] = [
    ...drafts.filter((draft) => draft.severity === 'error'),
    ...drafts.filter((draft) => draft.severity === 'warning'),
  ]

  return ordered.map((draft, index) => ({ ...draft, id: `problema-${index}` }))
}
