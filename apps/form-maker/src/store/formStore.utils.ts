import { v4 as uuidv4 } from 'uuid'
import { INDUSTRIA_COMERCIO_FORM_STEPS } from '../constants/baseTemplate'
import { GRID_BASE_COLUMNS } from '../constants/grid'
import {
  getIndustriaComercioFormTemplate,
  getIndustriaComercioIntroTemplate,
  getRitFormTemplate,
} from '../lib/baseTemplate/baseTemplate'
import { isRitFormType } from '../lib/formType/formType'
import { pruneDataSourceReferencing } from '../lib/fieldDataSource/fieldDataSource'
import { collectFieldNames, slugifyFieldName, uniqueFieldName } from '../lib/fieldName/fieldName'
import { layoutModeFor } from '../lib/layoutMode/layoutMode'
import { pruneRulesReferencing } from '../lib/fieldRule/fieldRule'
import { pruneOverridesReferencing } from '../lib/fieldValidationOverride/fieldValidationOverride'
import type { CanvasField, FieldOption } from '../types/field'
import type {
  CanvasRow,
  FormStep,
  FormStepTemplate,
  IntroModalStep,
  IntroStepTemplate,
} from '../types/formStructure'
import type { CanvasTarget, FieldPlacement } from '../types/placement'
import type { FormType } from '../types/setup'
import type { StateSlice } from '../types/store'
// Constructores, recorridos de todo el lienzo y arranque desde la plantilla.

import { PERFORMANCE_STORAGE_KEY, THEME_STORAGE_KEY } from '../constants/storageKeys'

// Aca porque este archivo la necesita; formStore.ts la reexporta y el ciclo de imports va en un
// solo sentido.
export function findFieldById(rows: CanvasRow[], fieldId: string | null): CanvasField | null {
  if (!fieldId) return null

  for (const row of rows) {
    const field = row.fields.find((f) => f.id === fieldId)
    if (field) return field
  }

  return null
}

export function crossingNotice(labels: string[]): string | null {
  if (labels.length === 0) return null

  return `Quedaron campos del modal de entrada que dependen de campos del formulario (${labels.join(', ')}). El modal se llena primero, así que esa dependencia siempre va a ver el campo vacío: cámbiala en Lógica, Validaciones o Mapeo API.`
}

export function allRows(state: StateSlice): CanvasRow[] {
  return [
    ...state.formSteps.flatMap((step) => step.rows),
    ...state.introModal.steps.flatMap((step) => step.rows),
  ]
}

export function rowsOfTarget(state: StateSlice, target: CanvasTarget): CanvasRow[] {
  const steps: { stepId: string; rows: CanvasRow[] }[] =
    target.type === 'formStep' ? state.formSteps : state.introModal.steps

  return steps.find((step) => step.stepId === target.stepId)?.rows ?? []
}

// Tras deshacer o rehacer la vista tiene que apuntar a algo que exista. El historial ya guarda paso
// activo y seleccion: esto es la red para cuando no coinciden.
export function reconcileViewAfterHistory(
  state: StateSlice & { activeCanvas: CanvasTarget; selectedFieldIds: string[] },
): { activeCanvas: CanvasTarget; selectedFieldIds: string[]; transferNotice: null } {
  const steps: { stepId: string }[] =
    state.activeCanvas.type === 'formStep' ? state.formSteps : state.introModal.steps
  const activeCanvas: CanvasTarget = steps.some((step) => step.stepId === state.activeCanvas.stepId)
    ? state.activeCanvas
    : { type: 'formStep', stepId: state.formSteps[0].stepId }
  const present: Set<string> = new Set<string>(
    rowsOfTarget(state, activeCanvas).flatMap((row) => row.fields.map((field) => field.id)),
  )
  const kept: string[] = state.selectedFieldIds.filter((fieldId) => present.has(fieldId))

  return {
    activeCanvas,
    // La misma referencia si no se cayo ninguno.
    selectedFieldIds: kept.length === state.selectedFieldIds.length ? state.selectedFieldIds : kept,
    // El aviso de cruce era de una mudanza deshecha.
    transferNotice: null,
  }
}

// El otro lado de la frontera modal / formulario: ahi quedan las referencias cruzadas tras la
// mudanza.
export function rowsAcrossFrom(state: StateSlice, target: CanvasTarget): CanvasRow[] {
  return target.type === 'formStep'
    ? state.introModal.steps.flatMap((step) => step.rows)
    : state.formSteps.flatMap((step) => step.rows)
}

export function findAnyField(state: StateSlice, fieldId: string): CanvasField | null {
  for (const step of state.formSteps) {
    const field = findFieldById(step.rows, fieldId)
    if (field) return field
  }

  for (const step of state.introModal.steps) {
    const field = findFieldById(step.rows, fieldId)
    if (field) return field
  }

  return null
}

// El tema y el rendimiento se quedan en localStorage a proposito (ver constants/storageKeys): se
// leen al crear el store, antes de pintar, y IndexedDB es asincrono.
export function getInitialDarkMode(): boolean {
  if (typeof window === 'undefined') return false
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
  if (stored === 'dark') return true
  if (stored === 'light') return false

  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

// Sin eleccion guardada sigue a prefers-reduced-motion: Windows sin animaciones arranca en bajo
// rendimiento. Despues manda el boton.
export function getInitialLowPerformance(): boolean {
  if (typeof window === 'undefined') return false
  const stored = window.localStorage.getItem(PERFORMANCE_STORAGE_KEY)
  if (stored === 'low') return true
  if (stored === 'normal') return false

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// En tablet y celular los paneles son cajones encima del lienzo (T1 de docs/Plan-Movil.md): abiertos
// de arranque lo taparian al cargar. Sin ventana (las pruebas) arranca como el escritorio.
export function getInitialPanelsOpen(): boolean {
  if (typeof window === 'undefined' || typeof window.innerWidth !== 'number') return true

  return layoutModeFor(window.innerWidth) === 'desktop'
}

// Plantilla de fabrica: el ICA y los tres tramites del RIT; las otras declaraciones arrancan con un
// paso vacio.
function formTemplateFor(formType: FormType): FormStepTemplate[] {
  if (formType === 'industria_comercio') return getIndustriaComercioFormTemplate()
  if (isRitFormType(formType)) return getRitFormTemplate(formType)

  return []
}

export function buildInitialFormSteps(formType: FormType): FormStep[] {
  const templates: FormStepTemplate[] = formTemplateFor(formType)
  const stepCount: number =
    formType === 'industria_comercio'
      ? INDUSTRIA_COMERCIO_FORM_STEPS
      : Math.max(templates.length, 1)

  return Array.from({ length: stepCount }, (_, index) => {
    const template: FormStepTemplate | undefined = templates[index]

    return {
      stepId: uuidv4(),
      title: template?.title ?? `Paso ${index + 1}`,
      subtitle: template?.subtitle,
      rows: template?.rows ?? [createEmptyRow()],
      groups: template?.groups,
    }
  })
}

export function buildInitialIntroSteps(formType: FormType, stepCount: number): IntroModalStep[] {
  const templates: IntroStepTemplate[] =
    formType === 'industria_comercio' ? getIndustriaComercioIntroTemplate() : []

  return Array.from({ length: stepCount }, (_, index) => {
    const template: IntroStepTemplate | undefined = templates[index]

    return {
      stepId: uuidv4(),
      title: template?.title ?? `Paso ${index + 1}`,
      subtitle: template?.subtitle,
      rows: template?.rows ?? [createEmptyRow()],
    }
  })
}

// Pasa las filas de cada paso de los dos lienzos por mapRows y conserva lo que no cambio: un paso,
// el arreglo de pasos o el modal sin cambios siguen siendo el mismo objeto, y si nada cambio vuelve
// el mismo slice (con el estado, set no avisa a nadie). Sin esto cada edicion rehacia todos los
// pasos y filas y ningun memo del lienzo podia saltarse nada.
function mapStepsEverywhere(
  slice: StateSlice,
  mapRows: (rows: CanvasRow[]) => CanvasRow[],
): StateSlice {
  const mapSteps = <T extends { rows: CanvasRow[] }>(steps: T[]): T[] => {
    let changed: boolean = false
    const next: T[] = steps.map((step) => {
      const rows: CanvasRow[] = mapRows(step.rows)
      if (rows === step.rows) return step
      changed = true
      return { ...step, rows }
    })
    return changed ? next : steps
  }

  const formSteps: FormStep[] = mapSteps(slice.formSteps)
  const introSteps: IntroModalStep[] = mapSteps(slice.introModal.steps)
  if (formSteps === slice.formSteps && introSteps === slice.introModal.steps) return slice

  return {
    formSteps,
    introModal: introSteps === slice.introModal.steps ? slice.introModal : { steps: introSteps },
  }
}

// Si alguna clave del parche trae otro valor. undefined contra ausente cuenta como igual, como en
// sameDocument: un parche asi no es un cambio.
export function patchChanges<T extends object>(target: T, patch: Partial<T>): boolean {
  const current: Record<string, unknown> = target as Record<string, unknown>
  return Object.entries(patch).some(([key, value]) => !Object.is(current[key], value))
}

// En los dos lienzos sin averiguar en cual esta: recorrer de mas es barato y evita ramificar. Si el
// updater devuelve el mismo campo, nada cambia.
export function mapFieldEverywhere(
  slice: StateSlice,
  fieldId: string,
  updater: (field: CanvasField) => CanvasField,
): StateSlice {
  return mapStepsEverywhere(slice, (rows) => {
    let changed: boolean = false
    const next: CanvasRow[] = rows.map((row) => {
      const index: number = row.fields.findIndex((field) => field.id === fieldId)
      if (index === -1) return row
      const updated: CanvasField = updater(row.fields[index])
      if (updated === row.fields[index]) return row
      changed = true
      return { ...row, fields: row.fields.map((field, i) => (i === index ? updated : field)) }
    })
    return changed ? next : rows
  })
}

// Borra los campos y limpia lo que les apuntaba (condiciones, reglas, validaciones condicionales,
// padre del catalogo, etiqueta externa): si no, el export sacaria uuids. La etiqueta sobrevive sin
// vinculo.
export function removeFieldsEverywhere(slice: StateSlice, fieldIds: string[]): StateSlice {
  if (fieldIds.length === 0) return slice

  const removed: Set<string> = new Set<string>(fieldIds)
  const references = (id: string | undefined): boolean => id !== undefined && removed.has(id)
  const applyTo = (rows: CanvasRow[]): CanvasRow[] =>
    rows.map((row) => ({
      ...row,
      fields: row.fields
        .filter((field) => !removed.has(field.id))
        .map((field) => ({
          ...field,
          enableWhen: references(field.enableWhen?.fieldId) ? undefined : field.enableWhen,
          visibleWhen: references(field.visibleWhen?.fieldId) ? undefined : field.visibleWhen,
          labelFor: references(field.labelFor) ? undefined : field.labelFor,
          dataSource: fieldIds.reduce(pruneDataSourceReferencing, field.dataSource),
          validations: {
            ...field.validations,
            overrides: fieldIds.reduce(pruneOverridesReferencing, field.validations.overrides),
          },
          logic: {
            ...field.logic,
            rules: fieldIds.reduce(pruneRulesReferencing, field.logic.rules),
          },
        })),
    }))

  return {
    formSteps: slice.formSteps.map((step) => ({ ...step, rows: applyTo(step.rows) })),
    introModal: {
      steps: slice.introModal.steps.map((step) => ({ ...step, rows: applyTo(step.rows) })),
    },
  }
}

export function stepFieldIds(step: { rows: CanvasRow[] }): string[] {
  return step.rows.flatMap((row) => row.fields.map((field) => field.id))
}

export function createOptions(optionCount: number): FieldOption[] {
  return Array.from({ length: Math.max(2, optionCount) }, (_, index) => ({
    id: uuidv4(),
    label: `Opción ${index + 1}`,
  }))
}

// Como mapFieldEverywhere: si el updater devuelve la misma fila, nada cambia.
export function mapRowEverywhere(
  slice: StateSlice,
  rowId: string,
  updater: (row: CanvasRow) => CanvasRow,
): StateSlice {
  return mapStepsEverywhere(slice, (rows) => {
    let changed: boolean = false
    const next: CanvasRow[] = rows.map((row) => {
      if (row.id !== rowId) return row
      const updated: CanvasRow = updater(row)
      if (updated !== row) changed = true
      return updated
    })
    return changed ? next : rows
  })
}

export function createEmptyRow(): CanvasRow {
  return { id: uuidv4(), columns: GRID_BASE_COLUMNS, fields: [] }
}

export function allFieldNames(slice: StateSlice, exceptFieldId?: string): Set<string> {
  const rows: CanvasRow[] = [
    ...slice.formSteps.flatMap((step) => step.rows),
    ...slice.introModal.steps.flatMap((step) => step.rows),
  ]

  return collectFieldNames(rows, exceptFieldId)
}

// Sin opciones aunque el tipo las admita: se configuran despues, solo si queda excluido; uno
// mapeado las recibe del catalogo.
export function createEmptyField(
  type: string,
  label: string,
  placement: FieldPlacement,
  taken: Set<string>,
): CanvasField {
  const field: CanvasField = {
    id: uuidv4(),
    name: uniqueFieldName(slugifyFieldName(label), taken),
    type,
    label,
    colStart: placement.colStart,
    colSpan: placement.colSpan,
    validations: {},
    styles: {},
    logic: {},
  }

  if (type === 'file') {
    field.fileConfig = { acceptedFormats: [], maxSizeMB: 10 }
  }

  return field
}
