import { RIT_RESPONSABLES_ARRAY_PATH } from '../../constants/payloadSchema'
import type { CanvasField, FieldCondition } from '../../types/field'
import type { FieldGraph } from '../../types/fieldGraph'
import type { ScriptCompileResult } from '../../types/fieldScript'
import type { DiagnoseFormInput, ProblemTarget } from '../../types/formDiagnostics'
import type { CanvasRow } from '../../types/formStructure'
import type { SchemaLeaf, SchemaNode } from '../../types/payloadSchema'
import type { CanvasTarget } from '../../types/placement'
import type { SidebarTab } from '../../types/ui'
import { unsupportedDeclarations } from '../cssStyles/cssStyles'
import { isAttachmentCapable, isValidAttachmentId } from '../fieldAttachment/fieldAttachment'
import { isValidConceptId } from '../fieldConcept/fieldConcept'
import { buildFieldGraph, describeCycle, topologicalOrder } from '../fieldGraph/fieldGraph'
import { isPresentationalField } from '../fieldKind/fieldKind'
import { isOptionBasedField } from '../fieldOptions/fieldOptions'
import {
  checkScriptSyntax,
  compileScript,
  composeScriptBody,
  fieldRefText,
  validatePrelude,
} from '../fieldScript/fieldScript'
import { enabledChecks } from '../groupCheck/groupCheck'
import { hasReservedPathKey, resolveLeaf } from '../payloadSchema/payloadSchema'
import {
  ATTACHMENT_IN_DECLARATION_MESSAGE,
  ATTACHMENT_IN_GROUP_MESSAGE,
  ATTACHMENT_NOT_FILE_MESSAGE,
  CONCEPT_IN_GROUP_MESSAGE,
  CONCEPT_IN_RIT_MESSAGE,
  CYCLE_MESSAGE,
  DUPLICATE_ATTACHMENT_ID_MESSAGE,
  DUPLICATE_CONCEPT_ID_MESSAGE,
  HOST_MAPPING_MESSAGE,
  INVALID_ATTACHMENT_ID_MESSAGE,
  INVALID_CONCEPT_ID_MESSAGE,
  INVALID_CONDITION_PATTERN_MESSAGE,
  INVALID_OVERRIDE_PATTERN_MESSAGE,
  INVALID_PATTERN_MESSAGE,
  ORPHAN_MAPPING_MESSAGE,
  PRELUDE_READS_FIELDS_MESSAGE,
  PRELUDE_WHERE,
  RESERVED_MAPPING_MESSAGE,
  RIT_FORM_WHERE,
  RIT_NO_ATTACHMENTS_MESSAGE,
  RIT_NO_RESPONSABLES_MESSAGE,
  RIT_RESPONSABLES_OPTIONAL_MESSAGE,
  SCRIPT_SUBJECT,
  TYPES_WITHOUT_PATTERN,
  UNKNOWN_REFS_HINT,
  UNNAMED_LABEL,
  UNSUPPORTED_CSS_MESSAGE,
  UNSUPPORTED_TOOLTIP_CSS_MESSAGE,
} from './formDiagnostics.constants'
import type {
  LocatedField,
  LocatedGroup,
  LocatedItems,
  LocatedRow,
  PreludeCheck,
  ProblemDraft,
} from './formDiagnostics.types'

// Detectores, uno por tipo de problema; cada uno recibe la cosa ubicada en su lienzo para el "Ir".

export function locateItems(input: DiagnoseFormInput): LocatedItems {
  const items: LocatedItems = { fields: [], rows: [], groups: [] }

  for (const step of input.formSteps) {
    const canvas: CanvasTarget = { type: 'formStep', stepId: step.stepId }
    addRows(items, step.rows, canvas, step.title)
    for (const group of step.groups ?? []) items.groups.push({ group, canvas })
  }

  for (const step of input.introSteps) {
    addRows(items, step.rows, { type: 'introStep', stepId: step.stepId }, step.title)
  }

  return items
}

function addRows(
  items: LocatedItems,
  rows: CanvasRow[],
  canvas: CanvasTarget,
  stepTitle: string,
): void {
  for (const [index, row] of rows.entries()) {
    items.rows.push({ row, canvas, where: `Fila ${index + 1} · ${stepTitle}` })
    for (const field of row.fields) {
      items.fields.push({ field, canvas, inGroup: row.groupId !== undefined })
    }
  }
}

function fieldWhere(field: CanvasField): string {
  const label: string = field.label.trim()

  return label.length > 0 ? `${label} · ${field.name}` : field.name
}

function fieldTarget(located: LocatedField, tab: SidebarTab): ProblemTarget {
  return { kind: 'field', fieldId: located.field.id, canvas: located.canvas, tab }
}

function nameOrUnnamed(label: string | undefined): string {
  const trimmed: string = label?.trim() ?? ''

  return trimmed.length > 0 ? trimmed : UNNAMED_LABEL
}

export function regexError(source: string): string | null {
  try {
    // Solo interesa si el constructor lanza; el patron no se usa aca.
    new RegExp(source)
    return null
  } catch (error) {
    return error instanceof Error ? error.message : 'Expresión inválida.'
  }
}

export function checkPrelude(formScript: string): PreludeCheck {
  const validation = validatePrelude(formScript)
  const target: ProblemTarget = { kind: 'prelude' }
  const problems: ProblemDraft[] = []

  if (validation.error) {
    problems.push({
      severity: 'error',
      where: PRELUDE_WHERE,
      message: `${SCRIPT_SUBJECT} no compila: ${validation.error}`,
      target,
    })
  }

  if (validation.refs.length > 0) {
    const names: string[] = [...new Set(validation.refs.map((ref) => fieldRefText(ref.name)))]
    problems.push({
      severity: 'error',
      where: PRELUDE_WHERE,
      message: `${PRELUDE_READS_FIELDS_MESSAGE} ${names.join(', ')}`,
      target,
    })
  }

  // Con el preludio roto (o leyendo campos) los scripts se validan sin el: un solo reporte, no uno
  // por campo.
  return { problems, prelude: validation.isValid ? formScript : undefined }
}

// Separa el error del script del que aparece al pegarle el preludio (una constante declarada en los
// dos).
function scriptDrafts(
  source: string,
  knownNames: Set<string>,
  prelude: string | undefined,
  where: string,
  target: ProblemTarget,
  subject: string,
): ProblemDraft[] {
  if (source.trim().length === 0) return []

  const compiled: ScriptCompileResult = compileScript(source, knownNames)

  // La referencia desconocida va sola: suele ser tambien el error de sintaxis.
  if (compiled.unknown.length > 0) {
    const refs: string = compiled.unknown.map(fieldRefText).join(', ')
    const noun: string = compiled.unknown.length === 1 ? 'que no es un campo' : 'que no son campos'

    return [
      {
        severity: 'error',
        where,
        message: `${subject} lee ${refs}, ${noun}. ${UNKNOWN_REFS_HINT}`,
        target,
      },
    ]
  }

  const drafts: ProblemDraft[] = []
  const ownError: string | null = checkScriptSyntax(compiled.code)
  const body: string = composeScriptBody(compiled.code, prelude)
  const sharedError: string | null =
    ownError === null && body !== compiled.code ? checkScriptSyntax(body) : null

  if (ownError) {
    drafts.push({
      severity: 'error',
      where,
      message: `${subject} no compila: ${ownError}`,
      target,
    })
  } else if (sharedError) {
    drafts.push({
      severity: 'error',
      where,
      message: `${subject} no compila junto con el script del formulario: ${sharedError}`,
      target,
    })
  }

  return drafts
}

export function scriptProblems(
  located: LocatedField,
  knownNames: Set<string>,
  prelude: string | undefined,
): ProblemDraft[] {
  const { field } = located
  const where: string = fieldWhere(field)
  const target: ProblemTarget = fieldTarget(located, 'logic')

  // Igual que el export: un campo presentacional no calcula nada, pero sus reglas viajan igual.
  const own: ProblemDraft[] = isPresentationalField(field.type)
    ? []
    : scriptDrafts(field.logic.script ?? '', knownNames, prelude, where, target, SCRIPT_SUBJECT)

  const effects: ProblemDraft[] = (field.logic.rules ?? []).flatMap((rule) =>
    rule.effects.flatMap((effect) =>
      effect.kind === 'script'
        ? scriptDrafts(
            effect.source,
            knownNames,
            prelude,
            where,
            target,
            `El efecto de la regla «${nameOrUnnamed(rule.label)}»`,
          )
        : [],
    ),
  )

  return [...own, ...effects]
}

function schemaEmbedsPattern(type: string): boolean {
  return (
    !isPresentationalField(type) &&
    !isOptionBasedField(type) &&
    !TYPES_WITHOUT_PATTERN.includes(type)
  )
}

export function patternProblems(located: LocatedField): ProblemDraft[] {
  const { field } = located
  if (!schemaEmbedsPattern(field.type)) return []

  const where: string = fieldWhere(field)
  const target: ProblemTarget = fieldTarget(located, 'validations')
  const drafts: ProblemDraft[] = []

  const baseError: string | null = field.validations.pattern
    ? regexError(field.validations.pattern)
    : null
  if (baseError) {
    drafts.push({
      severity: 'error',
      where,
      message: `${INVALID_PATTERN_MESSAGE} ${baseError}`,
      target,
    })
  }

  for (const override of field.validations.overrides ?? []) {
    const error: string | null = override.validations.pattern
      ? regexError(override.validations.pattern)
      : null
    if (error) {
      drafts.push({
        severity: 'error',
        where,
        message: `${INVALID_OVERRIDE_PATTERN_MESSAGE} ${error}`,
        target,
      })
    }
  }

  return drafts
}

// matches con un patron roto nunca se cumple en el simulador: el error no se ve, por eso se revisa.
export function conditionPatternProblems(located: LocatedField): ProblemDraft[] {
  const { field } = located
  const where: string = fieldWhere(field)
  const logic: ProblemTarget = fieldTarget(located, 'logic')
  const validations: ProblemTarget = fieldTarget(located, 'validations')

  const conditions: [FieldCondition | undefined, ProblemTarget][] = [
    [field.visibleWhen, logic],
    [field.enableWhen, logic],
    ...(field.logic.rules ?? []).flatMap((rule) =>
      rule.when.map((condition): [FieldCondition, ProblemTarget] => [condition, logic]),
    ),
    ...(field.validations.overrides ?? []).map((override): [FieldCondition, ProblemTarget] => [
      override.when,
      validations,
    ]),
  ]

  return conditions.flatMap(([condition, target]): ProblemDraft[] => {
    if (condition?.operator !== 'matches') return []

    const source: string = String(condition.value ?? '')
    if (source.length === 0) return []

    const error: string | null = regexError(source)
    return error
      ? [
          {
            severity: 'error',
            where,
            message: `${INVALID_CONDITION_PATTERN_MESSAGE} ${error}`,
            target,
          },
        ]
      : []
  })
}

// Como useApiMappingPanel: una ruta inexistente es huerfana; una hoja del aplicativo no es de
// nadie. El contrato es el del tipo de formulario.
export function mappingProblems(located: LocatedField, schema: SchemaNode): ProblemDraft[] {
  const binding = located.field.apiBinding
  if (binding?.kind !== 'mapped') return []

  const leaf: SchemaLeaf | null = resolveLeaf(schema, binding.path)
  const where: string = fieldWhere(located.field)
  const target: ProblemTarget = fieldTarget(located, 'apiMapping')

  if (hasReservedPathKey(binding.path)) {
    return [
      { severity: 'error', where, message: `${RESERVED_MAPPING_MESSAGE} ${binding.path}`, target },
    ]
  }

  if (leaf === null) {
    return [
      { severity: 'warning', where, message: `${ORPHAN_MAPPING_MESSAGE} ${binding.path}`, target },
    ]
  }

  if (leaf.providedByHost) {
    return [
      { severity: 'warning', where, message: `${HOST_MAPPING_MESSAGE} ${binding.path}`, target },
    ]
  }

  return []
}

// Errores: sin id no viaja, con id repetido se pisan, y dentro de un grupo la lista plana lo ignora
// (eso solo llega editando el JSON a mano).
export function conceptProblems(
  located: LocatedField,
  owners: Map<number, CanvasField[]>,
): ProblemDraft[] {
  const binding = located.field.apiBinding
  if (binding?.kind !== 'concept' || isPresentationalField(located.field.type)) return []

  const where: string = fieldWhere(located.field)
  const target: ProblemTarget = fieldTarget(located, 'apiMapping')
  const problems: ProblemDraft[] = []

  if (located.inGroup) {
    problems.push({ severity: 'error', where, message: CONCEPT_IN_GROUP_MESSAGE, target })
  }

  if (!isValidConceptId(binding.idConcepto)) {
    problems.push({ severity: 'error', where, message: INVALID_CONCEPT_ID_MESSAGE, target })
    return problems
  }

  const others: CanvasField[] = (owners.get(binding.idConcepto) ?? []).filter(
    (owner) => owner.id !== located.field.id,
  )

  if (others.length > 0) {
    problems.push({
      severity: 'error',
      where,
      message: `${DUPLICATE_CONCEPT_ID_MESSAGE} ${binding.idConcepto} (${others.map(fieldWhere).join(', ')})`,
      target,
    })
  }

  return problems
}

// El destino que el tipo de formulario no tiene: el RIT no recibe conceptos y una declaracion no
// tiene adjuntos. El panel no los ofrece; solo llegan editando el JSON o cambiando de tipo.
export function destinationProblems(located: LocatedField, isRit: boolean): ProblemDraft[] {
  const kind = located.field.apiBinding?.kind
  if (isPresentationalField(located.field.type)) return []

  const where: string = fieldWhere(located.field)
  const target: ProblemTarget = fieldTarget(located, 'apiMapping')

  if (isRit && kind === 'concept') {
    return [{ severity: 'error', where, message: CONCEPT_IN_RIT_MESSAGE, target }]
  }

  if (!isRit && kind === 'attachment') {
    return [{ severity: 'error', where, message: ATTACHMENT_IN_DECLARATION_MESSAGE, target }]
  }

  return []
}

// Errores, como los del concepto: sin id no viaja, con id repetido el backend no distingue los
// archivos, y dentro de un grupo o en un campo que no es archivo la lista lo ignora.
export function attachmentProblems(
  located: LocatedField,
  owners: Map<number, CanvasField[]>,
): ProblemDraft[] {
  const binding = located.field.apiBinding
  if (binding?.kind !== 'attachment' || isPresentationalField(located.field.type)) return []

  const where: string = fieldWhere(located.field)
  const target: ProblemTarget = fieldTarget(located, 'apiMapping')

  if (!isAttachmentCapable(located.field.type)) {
    return [{ severity: 'error', where, message: ATTACHMENT_NOT_FILE_MESSAGE, target }]
  }

  const problems: ProblemDraft[] = []

  if (located.inGroup) {
    problems.push({ severity: 'error', where, message: ATTACHMENT_IN_GROUP_MESSAGE, target })
  }

  if (!isValidAttachmentId(binding.idTipoDocumentoAdjunto)) {
    problems.push({ severity: 'error', where, message: INVALID_ATTACHMENT_ID_MESSAGE, target })
    return problems
  }

  const others: CanvasField[] = (owners.get(binding.idTipoDocumentoAdjunto) ?? []).filter(
    (owner) => owner.id !== located.field.id,
  )

  if (others.length > 0) {
    problems.push({
      severity: 'error',
      where,
      message: `${DUPLICATE_ATTACHMENT_ID_MESSAGE} ${binding.idTipoDocumentoAdjunto} (${others.map(fieldWhere).join(', ')})`,
      target,
    })
  }

  return problems
}

// Avisos de un formulario del RIT: lo que el backend rechaza (sin adjuntos o sin responsable legal).
// Son avisos y no errores: el autor puede estar armandolo a medias.
export function ritFormProblems(items: LocatedItems): ProblemDraft[] {
  const problems: ProblemDraft[] = []
  const payloadTarget: ProblemTarget = { kind: 'payload' }

  const hasAttachment: boolean = items.fields.some(
    (located) =>
      located.field.apiBinding?.kind === 'attachment' &&
      isAttachmentCapable(located.field.type) &&
      !located.inGroup,
  )
  if (!hasAttachment) {
    problems.push({
      severity: 'warning',
      where: RIT_FORM_WHERE,
      message: RIT_NO_ATTACHMENTS_MESSAGE,
      target: payloadTarget,
    })
  }

  const responsables: LocatedGroup[] = items.groups.filter(
    (located) => located.group.arrayPath === RIT_RESPONSABLES_ARRAY_PATH,
  )
  if (responsables.length === 0) {
    problems.push({
      severity: 'warning',
      where: RIT_FORM_WHERE,
      message: RIT_NO_RESPONSABLES_MESSAGE,
      target: payloadTarget,
    })
  }

  for (const { group, canvas } of responsables) {
    if (group.min >= 1) continue

    const title: string = group.title.trim()
    problems.push({
      severity: 'warning',
      where: title.length > 0 ? title : group.name,
      message: RIT_RESPONSABLES_OPTIONAL_MESSAGE,
      target: { kind: 'group', groupId: group.id, canvas },
    })
  }

  return problems
}

function cssDrafts(
  text: string | undefined,
  prefix: string,
  where: string,
  target: ProblemTarget,
): ProblemDraft[] {
  if (!text) return []

  const unsupported: string[] = unsupportedDeclarations(text)
  return unsupported.length > 0
    ? [{ severity: 'warning', where, message: `${prefix} ${unsupported.join('; ')}`, target }]
    : []
}

export function fieldCssProblems(located: LocatedField): ProblemDraft[] {
  const { field } = located
  const where: string = fieldWhere(field)

  return [
    ...cssDrafts(
      field.styles.customCss,
      UNSUPPORTED_CSS_MESSAGE,
      where,
      fieldTarget(located, 'styles'),
    ),
    ...cssDrafts(
      field.tooltip?.customCss,
      UNSUPPORTED_TOOLTIP_CSS_MESSAGE,
      where,
      fieldTarget(located, 'attributes'),
    ),
  ]
}

export function rowCssProblems(located: LocatedRow): ProblemDraft[] {
  return cssDrafts(located.row.styles?.customCss, UNSUPPORTED_CSS_MESSAGE, located.where, {
    kind: 'row',
    rowId: located.row.id,
    canvas: located.canvas,
  })
}

export function groupCheckProblems(
  located: LocatedGroup,
  knownNames: Set<string>,
  prelude: string | undefined,
): ProblemDraft[] {
  const { group, canvas } = located
  const title: string = group.title.trim()
  const where: string = title.length > 0 ? title : group.name
  const target: ProblemTarget = { kind: 'group', groupId: group.id, canvas }

  // Las apagadas no viajan en el export, asi que tampoco se revisan.
  return enabledChecks(group.checks).flatMap((check) =>
    scriptDrafts(
      check.script,
      knownNames,
      prelude,
      where,
      target,
      `La comprobación «${nameOrUnnamed(check.label)}»`,
    ),
  )
}

// Un ciclo por vez: corregido, la siguiente exportacion muestra el que quede.
export function cycleProblems(fields: LocatedField[]): ProblemDraft[] {
  const graph: FieldGraph = buildFieldGraph(fields.map((located) => located.field))
  const cycle: string[] | null = topologicalOrder(graph).cycle
  if (!cycle || cycle.length === 0) return []

  const first: LocatedField | undefined = fields.find((located) => located.field.id === cycle[0])
  if (!first) return []

  return [
    {
      severity: 'error',
      where: fieldWhere(first.field),
      message: `${CYCLE_MESSAGE} ${describeCycle(graph, cycle)}`,
      target: fieldTarget(first, 'logic'),
    },
  ]
}
