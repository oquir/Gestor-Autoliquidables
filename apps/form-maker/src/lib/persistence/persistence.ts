import { DRAFT_KEY, RIT_DRAFT_KEYS } from '../../constants/storageKeys'
import type {
  DraftLoad,
  DraftPayload,
  DraftSaveResult,
  FieldRename,
  LocalWriteResult,
  RitFormType,
} from '../../types'
import { migrateFieldNames } from '../fieldName'
import { readLocal, removeLocal, writeLocal } from '../localDb'
import { migrateRows } from '../rowLayout'
import {
  DRAFT_QUOTA_MESSAGE,
  DRAFT_SAVE_FAILED_MESSAGE,
  DRAFT_SCHEMA_VERSION,
} from './persistence.constants'
import { migrateDraft } from './persistence.migrations'
import { draftPayloadSchema } from './persistence.schema'
import type { LooseDraft } from './persistence.types'

// Borrador en el almacenamiento local (lib/localDb) con version: se migra antes de validar y, si no
// valida, se pierde entero (mejor que un store a medias). Viaja tambien en el export
// (builderDraft): lib/projectFile usa estas piezas.

export function buildDraftPayload(
  payload: Omit<DraftPayload, 'savedAt' | 'schemaVersion'>,
): DraftPayload {
  return {
    ...payload,
    schemaVersion: DRAFT_SCHEMA_VERSION,
    savedAt: new Date().toISOString(),
  }
}

// No lanza, como savePdfDesign: con el almacenamiento lleno el error salia del intervalo o del clic
// y nadie se enteraba. Asincrono: la lectura (loadDraft) ve el borrador en el acto, pero el
// resultado llega cuando el navegador confirma.
export async function saveDraft(
  payload: Omit<DraftPayload, 'savedAt' | 'schemaVersion'>,
): Promise<DraftSaveResult> {
  const result: LocalWriteResult = await writeLocal(DRAFT_KEY, buildDraftPayload(payload))
  if (result.ok) return { ok: true }

  return {
    ok: false,
    error: result.reason === 'quota' ? DRAFT_QUOTA_MESSAGE : DRAFT_SAVE_FAILED_MESSAGE,
  }
}

// Sincrono, del espejo: el almacenamiento tiene que haber arrancado (bootLocalDb).
export function loadDraft(): DraftLoad {
  const stored: unknown = readLocal(DRAFT_KEY)
  if (stored === undefined) return { status: 'empty' }

  // Un texto suelto es un JSON roto que la copia dejo tal cual: invalido, no una excepcion. Quien
  // borra un invalido es useDraftRecovery, no la carga.
  return parseDraft(stored)
}

// Valida un borrador ya parseado (del almacenamiento o de un archivo). Nunca lanza.
export function parseDraft(stored: unknown): DraftLoad {
  if (typeof stored !== 'object' || stored === null) return { status: 'invalid' }

  try {
    // Migrar antes de validar: al reves se descartaria lo que la migracion puede salvar.
    const parsed = draftPayloadSchema.safeParse(migrateDraft(stored as LooseDraft))
    if (!parsed.success) return { status: 'invalid' }

    const draft = parsed.data as DraftPayload
    // restoreDraft necesita un paso donde aterrizar; sin pasos solo llega un archivo editado a
    // mano.
    if (draft.formSteps.length === 0) return { status: 'invalid' }

    // Un solo conjunto para los dos lienzos: el export los mezcla en un espacio de nombres.
    const takenNames = new Set<string>()
    const renamed: FieldRename[] = []

    const migrated: DraftPayload = {
      ...draft,
      formSteps: draft.formSteps.map((step) => ({
        ...step,
        rows: migrateFieldNames(migrateRows(step.rows), takenNames, renamed),
      })),
      introModal: {
        steps: draft.introModal.steps.map((step) => ({
          ...step,
          rows: migrateFieldNames(migrateRows(step.rows), takenNames, renamed),
        })),
      },
    }

    return { status: 'ok', draft: migrated, renamed }
  } catch {
    return { status: 'invalid' }
  }
}

// Uno mas nuevo no se migra hacia atras: se distingue del invalido para pedir actualizar.
export function isNewerDraft(stored: unknown): boolean {
  if (typeof stored !== 'object' || stored === null) return false

  const version: unknown = (stored as LooseDraft).schemaVersion
  return typeof version === 'number' && version > DRAFT_SCHEMA_VERSION
}

export function clearDraft(): void {
  void removeLocal(DRAFT_KEY)
}

// Aparta el tramite del RIT abierto en su clave antes de abrir otro. Se espera el resultado: si no
// se guardo, no se cambia de tramite (el lienzo se perderia al reemplazarlo).
export async function parkRitDraft(
  formType: RitFormType,
  payload: Omit<DraftPayload, 'savedAt' | 'schemaVersion'>,
): Promise<DraftSaveResult> {
  const result: LocalWriteResult = await writeLocal(
    RIT_DRAFT_KEYS[formType],
    buildDraftPayload(payload),
  )
  if (result.ok) return { ok: true }

  return {
    ok: false,
    error: result.reason === 'quota' ? DRAFT_QUOTA_MESSAGE : DRAFT_SAVE_FAILED_MESSAGE,
  }
}

// El apartado de un tramite. Uno de otro tramite (editado a mano) cuenta como invalido: abrirlo
// cambiaria el tramite sin que el autor lo eligiera.
export function loadRitDraft(formType: RitFormType): DraftLoad {
  const stored: unknown = readLocal(RIT_DRAFT_KEYS[formType])
  if (stored === undefined) return { status: 'empty' }

  const result: DraftLoad = parseDraft(stored)
  if (result.status === 'ok' && result.draft.setupConfig.formType !== formType) {
    return { status: 'invalid' }
  }

  return result
}

// Descartar el borrador o abrir otro archivo empieza de cero: sin esto, los tramites apartados de
// un municipio aparecerian al cambiar de tramite en el formulario de otro.
export function clearRitDrafts(): void {
  for (const key of Object.values(RIT_DRAFT_KEYS)) void removeLocal(key)
}
