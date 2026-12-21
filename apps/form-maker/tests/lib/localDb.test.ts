import { IDBFactory } from 'fake-indexeddb'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  CATALOG_BANK_KEY,
  DRAFT_KEY,
  OLD_KEY_PREFIX,
  PERFORMANCE_STORAGE_KEY,
  PDF_DESIGN_KEY_PREFIX,
  THEME_STORAGE_KEY,
  VALORES_KEY,
} from '../../src/constants/storageKeys'
import {
  bootLocalDb,
  closeLocalDb,
  localKeysWithPrefix,
  readLocal,
  removeLocal,
  writeLocal,
} from '../../src/lib/localDb/localDb'
import {
  createMemoryBackend,
  createUnavailableBackend,
  openIdbBackend,
} from '../../src/lib/localDb/localDb.backends'
import {
  LEGACY_COPIED_KEY,
  LOCAL_DB_OPEN_TIMEOUT_MS,
} from '../../src/lib/localDb/localDb.constants'
import type { LocalBackend } from '../../src/types/localDb'
import { bootMemoryDb } from '../helpers/localDbHarness'
import { createMemoryStorage, type MemoryStorage } from '../helpers/memoryStorage'

// El almacenamiento local: el espejo en memoria que se lee sin esperar, la escritura que llega a
// IndexedDB despues, la copia unica desde localStorage y los respaldos. IndexedDB es el de
// fake-indexeddb, una fabrica nueva por prueba.

const PDF_KEY: string = `${PDF_DESIGN_KEY_PREFIX}industria_comercio`

function legacyWith(entries: Record<string, string>): MemoryStorage {
  const storage: MemoryStorage = createMemoryStorage()
  for (const [key, value] of Object.entries(entries)) storage.setItem(key, value)

  return storage
}

beforeEach(() => {
  closeLocalDb()
})

afterEach(() => {
  closeLocalDb()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('espejo y escritura', () => {
  it('sin nada guardado, leer da undefined', async () => {
    await bootMemoryDb()

    expect(readLocal(DRAFT_KEY)).toBeUndefined()
  })

  it('lo ya guardado se lee al arrancar, sin esperar', async () => {
    await bootMemoryDb({ [DRAFT_KEY]: { a: 1 } })

    expect(readLocal(DRAFT_KEY)).toEqual({ a: 1 })
  })

  it('el espejo cambia en el acto, antes de que el navegador confirme', async () => {
    await bootMemoryDb()
    const pending = writeLocal(DRAFT_KEY, { a: 2 })

    expect(readLocal(DRAFT_KEY)).toEqual({ a: 2 })
    expect(await pending).toEqual({ ok: true })
  })

  it('el valor llega al backend', async () => {
    const backend: LocalBackend = await bootMemoryDb()
    await writeLocal(DRAFT_KEY, { a: 3 })

    expect((await backend.getAll()).get(DRAFT_KEY)).toEqual({ a: 3 })
  })

  it('dos guardados seguidos de la misma clave terminan con el último', async () => {
    const backend: LocalBackend = await bootMemoryDb()
    await Promise.all([writeLocal(DRAFT_KEY, { n: 1 }), writeLocal(DRAFT_KEY, { n: 2 })])

    expect((await backend.getAll()).get(DRAFT_KEY)).toEqual({ n: 2 })
  })

  it('un guardado pedido antes de terminar el arranque no lo pisa la carga inicial', async () => {
    const backend: LocalBackend = createMemoryBackend({ initial: { [DRAFT_KEY]: 'viejo' } })
    const boot = bootLocalDb({ backend, legacy: null })
    const write = writeLocal(DRAFT_KEY, 'nuevo')
    await Promise.all([boot, write])

    expect(readLocal(DRAFT_KEY)).toBe('nuevo')
    expect((await backend.getAll()).get(DRAFT_KEY)).toBe('nuevo')
  })

  it('con la cuota llena da quota y no lanza; el espejo conserva lo que se ve', async () => {
    await bootMemoryDb({}, 10)

    expect(await writeLocal(DRAFT_KEY, { texto: 'demasiado largo para caber' })).toEqual({
      ok: false,
      reason: 'quota',
    })
    expect(readLocal(DRAFT_KEY)).toEqual({ texto: 'demasiado largo para caber' })
  })

  it('cualquier otro error da failed y tampoco lanza', async () => {
    const backend: LocalBackend = await bootMemoryDb()
    backend.put = () => Promise.reject(new Error('SecurityError'))

    expect(await writeLocal(DRAFT_KEY, 1)).toEqual({ ok: false, reason: 'failed' })
  })

  it('removeLocal quita del espejo en el acto y del backend', async () => {
    const backend: LocalBackend = await bootMemoryDb({ [DRAFT_KEY]: 1 })
    const pending = removeLocal(DRAFT_KEY)

    expect(readLocal(DRAFT_KEY)).toBeUndefined()
    await pending
    expect((await backend.getAll()).has(DRAFT_KEY)).toBe(false)
  })

  it('localKeysWithPrefix lista las claves de PDF', async () => {
    await bootMemoryDb({ [PDF_KEY]: 1, [DRAFT_KEY]: 2 })

    expect(localKeysWithPrefix(PDF_DESIGN_KEY_PREFIX)).toEqual([PDF_KEY])
  })

  it('closeLocalDb deja todo como antes de arrancar', async () => {
    await bootMemoryDb({ [DRAFT_KEY]: 1 })
    closeLocalDb()

    expect(readLocal(DRAFT_KEY)).toBeUndefined()
  })
})

describe('IndexedDB', () => {
  it('guarda, lee y borra, y lo guardado sobrevive a reabrir', async () => {
    const factory: IDBFactory = new IDBFactory()
    const first: LocalBackend = await openIdbBackend(factory)
    await first.put('a', { n: 1 })
    await first.put('b', 'texto')
    await first.remove('b')
    first.close()

    const second: LocalBackend = await openIdbBackend(factory)

    expect(second.kind).toBe('indexeddb')
    expect([...(await second.getAll()).entries()]).toEqual([['a', { n: 1 }]])
    second.close()
  })

  it('guarda objetos con imágenes grandes sin pasarlos a texto', async () => {
    const factory: IDBFactory = new IDBFactory()
    const backend: LocalBackend = await openIdbBackend(factory)
    const image: string = `data:image/png;base64,${'A'.repeat(200_000)}`
    await backend.put(PDF_KEY, { design: { image } })

    expect((await backend.getAll()).get(PDF_KEY)).toEqual({ design: { image } })
    backend.close()
  })

  it('un valor que no se puede clonar da failed, no una excepción', async () => {
    const factory: IDBFactory = new IDBFactory()
    const backend: LocalBackend = await openIdbBackend(factory)
    await bootLocalDb({ backend, legacy: null })

    expect(await writeLocal(DRAFT_KEY, { f: () => 1 })).toEqual({ ok: false, reason: 'failed' })
  })
})

describe('copia única desde localStorage', () => {
  const draft = { schemaVersion: 7, formSteps: [] }
  const design = { schemaVersion: 2, design: { taxType: 'industria_comercio' } }

  async function bootWith(
    factory: IDBFactory,
    legacy: Storage,
    wrap?: (real: LocalBackend) => LocalBackend,
  ): Promise<LocalBackend> {
    closeLocalDb()
    const real: LocalBackend = await openIdbBackend(factory)
    const backend: LocalBackend = wrap ? wrap(real) : real
    await bootLocalDb({ backend, legacy })

    return real
  }

  it('copia el borrador, los diseños y los bancos, y borra las claves viejas al terminar', async () => {
    const factory: IDBFactory = new IDBFactory()
    const legacy: MemoryStorage = legacyWith({
      [DRAFT_KEY]: JSON.stringify(draft),
      [PDF_KEY]: JSON.stringify(design),
      [CATALOG_BANK_KEY]: JSON.stringify({ tipos: { source: 'custom', entries: [] } }),
    })
    const real: LocalBackend = await bootWith(factory, legacy)

    expect(readLocal(DRAFT_KEY)).toEqual(draft)
    expect(readLocal(PDF_KEY)).toEqual(design)
    expect(readLocal(CATALOG_BANK_KEY)).toEqual({ tipos: { source: 'custom', entries: [] } })
    expect((await real.getAll()).has(LEGACY_COPIED_KEY)).toBe(true)
    expect(legacy.getItem(DRAFT_KEY)).toBeNull()
    expect(legacy.getItem(PDF_KEY)).toBeNull()
    expect(legacy.getItem(CATALOG_BANK_KEY)).toBeNull()
  })

  it('nunca toca el tema ni el rendimiento', async () => {
    const legacy: MemoryStorage = legacyWith({
      [DRAFT_KEY]: JSON.stringify(draft),
      [THEME_STORAGE_KEY]: 'dark',
      [PERFORMANCE_STORAGE_KEY]: 'low',
    })
    const real: LocalBackend = await bootWith(new IDBFactory(), legacy)

    expect(legacy.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(legacy.getItem(PERFORMANCE_STORAGE_KEY)).toBe('low')
    expect([...(await real.getAll()).keys()]).not.toContain(THEME_STORAGE_KEY)
    expect([...(await real.getAll()).keys()]).not.toContain(PERFORMANCE_STORAGE_KEY)
  })

  it('un JSON roto se copia como texto: el borrador sigue dando inválido', async () => {
    const legacy: MemoryStorage = legacyWith({ [VALORES_KEY]: '{roto' })
    await bootWith(new IDBFactory(), legacy)

    expect(readLocal(VALORES_KEY)).toBe('{roto')
  })

  it('no se repite: lo que aparezca en localStorage después ya no se copia ni se borra', async () => {
    const factory: IDBFactory = new IDBFactory()
    await bootWith(factory, legacyWith({ [DRAFT_KEY]: JSON.stringify(draft) }))

    const later: MemoryStorage = legacyWith({ [DRAFT_KEY]: JSON.stringify({ otro: true }) })
    await bootWith(factory, later)

    expect(readLocal(DRAFT_KEY)).toEqual(draft)
    expect(later.getItem(DRAFT_KEY)).not.toBeNull()
  })

  it('lo que IndexedDB ya tiene manda sobre lo viejo, y lo viejo se borra', async () => {
    const factory: IDBFactory = new IDBFactory()
    const seed: LocalBackend = await openIdbBackend(factory)
    await seed.put(DRAFT_KEY, { nuevo: true })
    seed.close()
    const legacy: MemoryStorage = legacyWith({ [DRAFT_KEY]: JSON.stringify(draft) })
    await bootWith(factory, legacy)

    expect(readLocal(DRAFT_KEY)).toEqual({ nuevo: true })
    expect(legacy.getItem(DRAFT_KEY)).toBeNull()
  })

  it('si una escritura falla no borra nada ni marca, y el siguiente arranque lo reintenta', async () => {
    const factory: IDBFactory = new IDBFactory()
    const legacy: MemoryStorage = legacyWith({
      [DRAFT_KEY]: JSON.stringify(draft),
      [PDF_KEY]: JSON.stringify(design),
    })
    const failing = (real: LocalBackend): LocalBackend => ({
      ...real,
      put: (key, value) =>
        key === PDF_KEY ? Promise.reject(new Error('sin espacio')) : real.put(key, value),
    })
    const real: LocalBackend = await bootWith(factory, legacy, failing)

    expect(legacy.getItem(DRAFT_KEY)).not.toBeNull()
    expect(legacy.getItem(PDF_KEY)).not.toBeNull()
    expect((await real.getAll()).has(LEGACY_COPIED_KEY)).toBe(false)

    await bootWith(factory, legacy)

    expect(readLocal(PDF_KEY)).toEqual(design)
    expect(legacy.getItem(DRAFT_KEY)).toBeNull()
    expect(legacy.getItem(PDF_KEY)).toBeNull()
  })

  it('si falla solo la marca, tampoco borra las claves viejas', async () => {
    const legacy: MemoryStorage = legacyWith({ [DRAFT_KEY]: JSON.stringify(draft) })
    const failing = (real: LocalBackend): LocalBackend => ({
      ...real,
      put: (key, value) =>
        key === LEGACY_COPIED_KEY ? Promise.reject(new Error('sin espacio')) : real.put(key, value),
    })
    await bootWith(new IDBFactory(), legacy, failing)

    expect(legacy.getItem(DRAFT_KEY)).not.toBeNull()
  })

  it('con el respaldo (no IndexedDB) no hay nada que copiar', async () => {
    const legacy: MemoryStorage = legacyWith({ [DRAFT_KEY]: JSON.stringify(draft) })
    const backend: LocalBackend = createMemoryBackend()
    await bootLocalDb({ backend, legacy })

    expect(legacy.getItem(DRAFT_KEY)).not.toBeNull()
    expect(readLocal(DRAFT_KEY)).toBeUndefined()
  })
})

describe('respaldos', () => {
  it('si IndexedDB falla al abrir, usa localStorage y guarda como antes', async () => {
    const storage: MemoryStorage = legacyWith({ [DRAFT_KEY]: JSON.stringify({ viejo: true }) })
    vi.stubGlobal('indexedDB', {
      open: () => {
        throw new Error('boom')
      },
    })
    vi.stubGlobal('localStorage', storage)

    expect(await bootLocalDb()).toBe('localstorage')
    expect(readLocal(DRAFT_KEY)).toEqual({ viejo: true })

    expect(await writeLocal(DRAFT_KEY, { nuevo: true })).toEqual({ ok: true })
    expect(JSON.parse(storage.getItem(DRAFT_KEY) ?? 'null')).toEqual({ nuevo: true })
  })

  it('el respaldo no lee el tema ni el rendimiento', async () => {
    const storage: MemoryStorage = legacyWith({
      [THEME_STORAGE_KEY]: 'dark',
      [PERFORMANCE_STORAGE_KEY]: 'low',
    })
    vi.stubGlobal('indexedDB', undefined)
    vi.stubGlobal('localStorage', storage)
    await bootLocalDb()

    expect(readLocal(THEME_STORAGE_KEY)).toBeUndefined()
    expect(readLocal(PERFORMANCE_STORAGE_KEY)).toBeUndefined()
  })

  it('un open que nunca responde se rinde al vencer el tiempo y usa localStorage', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('indexedDB', { open: () => ({}) })
    vi.stubGlobal('localStorage', createMemoryStorage())

    const boot = bootLocalDb()
    await vi.advanceTimersByTimeAsync(LOCAL_DB_OPEN_TIMEOUT_MS)

    expect(await boot).toBe('localstorage')
  })

  it('sin ningún almacenamiento la sesión sigue con el espejo y guardar da failed', async () => {
    vi.stubGlobal('indexedDB', undefined)
    vi.stubGlobal('localStorage', undefined)

    expect(await bootLocalDb()).toBe('unavailable')
    expect(readLocal(DRAFT_KEY)).toBeUndefined()
    expect(await writeLocal(DRAFT_KEY, { a: 1 })).toEqual({ ok: false, reason: 'failed' })
    expect(readLocal(DRAFT_KEY)).toEqual({ a: 1 })
  })

  it('el backend no disponible rechaza al guardar y al borrar', async () => {
    const backend: LocalBackend = createUnavailableBackend()

    expect((await backend.getAll()).size).toBe(0)
    await expect(backend.put('a', 1)).rejects.toThrow()
    await expect(backend.remove('a')).rejects.toThrow()
  })
})

describe('cambio de nombre de las claves al prefijo nuevo', () => {
  it('renombra en IndexedDB y en localStorage sin perder nada', async () => {
    const real: LocalBackend = await openIdbBackend(new IDBFactory())
    await real.put(`${OLD_KEY_PREFIX}draft`, { formSteps: [] })
    await real.put(LEGACY_COPIED_KEY, 'ya')
    const legacy: MemoryStorage = legacyWith({
      [`${OLD_KEY_PREFIX}theme`]: 'dark',
      [`${OLD_KEY_PREFIX}pdf-industria_comercio`]: '{"v":1}',
    })

    await bootLocalDb({ backend: real, legacy })

    expect(readLocal(DRAFT_KEY)).toEqual({ formSteps: [] })
    expect(readLocal(`${OLD_KEY_PREFIX}draft`)).toBeUndefined()
    expect([...(await real.getAll()).keys()]).not.toContain(`${OLD_KEY_PREFIX}draft`)
    expect(legacy.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(legacy.getItem(`${OLD_KEY_PREFIX}theme`)).toBeNull()
    expect(legacy.getItem(PDF_KEY)).toBe('{"v":1}')
  })

  it('lo que ya existe con el nombre nuevo manda', async () => {
    const real: LocalBackend = await openIdbBackend(new IDBFactory())
    await real.put(`${OLD_KEY_PREFIX}valores`, 'viejo')
    await real.put(VALORES_KEY, 'nuevo')

    await bootLocalDb({ backend: real, legacy: null })

    expect(readLocal(VALORES_KEY)).toBe('nuevo')
    expect([...(await real.getAll()).keys()]).not.toContain(`${OLD_KEY_PREFIX}valores`)
  })
})
