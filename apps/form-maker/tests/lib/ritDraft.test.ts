import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { RIT_DRAFT_KEYS } from '../../src/constants/storageKeys'
import { closeLocalDb, readLocal, writeLocal } from '../../src/lib/localDb/localDb'
import {
  buildDraftPayload,
  clearRitDrafts,
  loadRitDraft,
  parkRitDraft,
} from '../../src/lib/persistence/persistence'
import { DRAFT_QUOTA_MESSAGE } from '../../src/lib/persistence/persistence.constants'
import { buildInitialFormSteps } from '../../src/store/formStore.utils'
import type { DraftLoad, DraftPayload, RitFormType } from '../../src/types'
import { bootMemoryDb } from '../helpers/localDbHarness'

// Cada tramite del RIT se aparta en su clave al cambiar a otro, y vuelve igual al regresar.

function ritPayload(formType: RitFormType): Omit<DraftPayload, 'savedAt' | 'schemaVersion'> {
  return {
    formSteps: buildInitialFormSteps(formType),
    introModal: { steps: [] },
    formScript: '',
    setupConfig: { isComplete: true, formType, hasIntroModal: false, introModalSteps: 0 },
  }
}

describe('tramites del RIT apartados', () => {
  beforeEach(async () => {
    await bootMemoryDb()
  })

  afterEach(() => {
    closeLocalDb()
  })

  it('sin apartado, loadRitDraft da vacio', () => {
    expect(loadRitDraft('rit_actualizacion')).toEqual({ status: 'empty' })
  })

  it('lo apartado vuelve con sus pasos y su tramite', async () => {
    const payload = ritPayload('rit_inscripcion')
    expect(await parkRitDraft('rit_inscripcion', payload)).toEqual({ ok: true })

    const loaded: DraftLoad = loadRitDraft('rit_inscripcion')
    expect(loaded.status).toBe('ok')
    if (loaded.status !== 'ok') return
    expect(loaded.draft.setupConfig.formType).toBe('rit_inscripcion')
    expect(loaded.draft.formSteps.map((step) => step.title)).toEqual(
      payload.formSteps.map((step) => step.title),
    )
  })

  it('cada tramite tiene su clave: apartar uno no toca otro', async () => {
    await parkRitDraft('rit_inscripcion', ritPayload('rit_inscripcion'))

    expect(readLocal(RIT_DRAFT_KEYS.rit_inscripcion)).toBeDefined()
    expect(readLocal(RIT_DRAFT_KEYS.rit_cancelacion)).toBeUndefined()
  })

  it('un apartado de otro tramite en la clave cuenta como invalido', async () => {
    await writeLocal(
      RIT_DRAFT_KEYS.rit_actualizacion,
      buildDraftPayload(ritPayload('rit_cancelacion')),
    )

    expect(loadRitDraft('rit_actualizacion')).toEqual({ status: 'invalid' })
  })

  it('clearRitDrafts borra los tres', async () => {
    for (const formType of Object.keys(RIT_DRAFT_KEYS) as RitFormType[]) {
      await parkRitDraft(formType, ritPayload(formType))
    }

    clearRitDrafts()

    for (const formType of Object.keys(RIT_DRAFT_KEYS) as RitFormType[]) {
      expect(loadRitDraft(formType)).toEqual({ status: 'empty' })
    }
  })

  it('sin espacio, parkRitDraft avisa en vez de lanzar', async () => {
    await bootMemoryDb({}, 10)

    expect(await parkRitDraft('rit_inscripcion', ritPayload('rit_inscripcion'))).toEqual({
      ok: false,
      error: DRAFT_QUOTA_MESSAGE,
    })
  })
})
