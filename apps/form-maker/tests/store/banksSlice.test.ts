import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { CATALOG_BANK_KEY, MAX_DATES_KEY, VALORES_KEY } from '../../src/constants/storageKeys'
import type { FechasMaximasPresentacion, FormState } from '../../src/types'
import type { LocalBackend } from '../../src/types/localDb'

// Los tres bancos del simulador viven en el mismo store y guardan cada cambio en el almacenamiento
// local: un banco sobrevive a descartar el borrador. El store nace vacio y hydrateBanks lo llena
// cuando el almacenamiento arranco.
// Modulo nuevo: sin aislamiento entre archivos (isolate: false) el store ya cargado compartiria el
// espejo de otra prueba. El arnes y lib/localDb se importan despues, de la misma tanda de modulos
// que el store: si no, serian otra instancia con otro espejo.
vi.resetModules()
const { bootMemoryDb } = await import('../helpers/localDbHarness')
const { readLocal } = await import('../../src/lib/localDb/localDb')
await bootMemoryDb({
  [CATALOG_BANK_KEY]: { tipos: { source: 'custom', entries: [{ id: '1', label: 'Guardado' }] } },
})
const { useFormStore } = await import('../../src/store/formStore')

const INITIAL: FormState = useFormStore.getState()

function state(): FormState {
  return useFormStore.getState()
}

// Lo guardado, sincrono: el espejo cambia al pedir el guardado.
function stored(key: string): unknown {
  return readLocal(key)
}

// Deja que las escrituras pendientes lleguen al backend.
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0))
}

const FECHAS: FechasMaximasPresentacion = {
  municipioId: 1,
  ica: [],
  reteica: [],
  autoretencionIca: [],
}

afterAll(async () => {
  const { closeLocalDb } = await import('../../src/lib/localDb/localDb')
  closeLocalDb()
})

beforeEach(() => {
  useFormStore.setState(INITIAL, true)
})

describe('bancos del simulador', () => {
  it('el store nace vacío y hydrateBanks lee lo guardado, sin paso de historial', () => {
    expect(INITIAL.catalogBank).toEqual({})
    expect(INITIAL.maxDates).toEqual({ source: 'default', custom: null })

    state().hydrateBanks()

    expect(state().catalogBank).toEqual({
      tipos: { source: 'custom', entries: [{ id: '1', label: 'Guardado' }] },
    })
    expect(useFormStore.temporal.getState().pastStates).toHaveLength(0)
  })

  it('cada cambio llega también al backend', async () => {
    const backend: LocalBackend = await bootMemoryDb()

    state().setCatalogEntries('municipios', [{ id: '5', label: 'Medellín' }])
    await settle()

    expect((await backend.getAll()).get(CATALOG_BANK_KEY)).toEqual(state().catalogBank)
  })

  it('con el almacenamiento lleno el cambio vale en la sesión', async () => {
    const failing: LocalBackend = await bootMemoryDb({}, 5)

    state().setCatalogEntries('municipios', [{ id: '5', label: 'Medellín' }])
    await settle()

    expect(state().catalogBank.municipios.entries).toHaveLength(1)
    expect((await failing.getAll()).has(CATALOG_BANK_KEY)).toBe(false)
    // Los demas casos, con un almacenamiento que si guarda.
    await bootMemoryDb()
  })

  it('cargar un catálogo lo deja en uso y lo guarda', () => {
    state().setCatalogEntries('municipios', [{ id: '5', label: 'Medellín' }])

    expect(state().catalogBank.municipios).toEqual({
      source: 'custom',
      entries: [{ id: '5', label: 'Medellín' }],
    })
    expect(stored(CATALOG_BANK_KEY)).toEqual(state().catalogBank)
  })

  it('volver a default conserva lo cargado; borrarlo lo quita', () => {
    state().setCatalogEntries('municipios', [{ id: '5', label: 'Medellín' }])
    state().setCatalogSource('municipios', 'default')

    expect(state().catalogBank.municipios.entries).toHaveLength(1)
    expect(state().catalogBank.municipios.source).toBe('default')

    state().clearCatalogEntries('municipios')
    expect(state().catalogBank.municipios).toBeUndefined()
    expect(stored(CATALOG_BANK_KEY)).toEqual(state().catalogBank)
  })

  it('cambiar el origen de un catálogo que no existe no hace nada', () => {
    const before: FormState = state()
    state().setCatalogSource('nada', 'custom')

    expect(state()).toBe(before)
  })

  it('fechas: cargar la deja en uso; null vuelve a la generada sin tirarla', () => {
    state().setMaxDates(FECHAS)
    expect(state().maxDates).toEqual({ source: 'custom', custom: FECHAS })

    state().setMaxDates(null)
    expect(state().maxDates).toEqual({ source: 'default', custom: FECHAS })
    state().setMaxDatesSource('custom')
    expect(stored(MAX_DATES_KEY)).toEqual({ source: 'custom', custom: FECHAS })
  })

  it('UVT y salario mínimo, igual', () => {
    const lista = [{ anio: 2027, uvt: 55000, smmlv: 1900000 }]
    state().setValores(lista)
    state().setValores(null)

    expect(state().valores).toEqual({ source: 'default', custom: lista })
    state().setValoresSource('custom')
    expect(stored(VALORES_KEY)).toEqual({ source: 'custom', custom: lista })
  })
})
