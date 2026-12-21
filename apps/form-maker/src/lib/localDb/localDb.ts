import type {
  LocalBackend,
  LocalBackendKind,
  LocalDbBootOptions,
  LocalWriteResult,
} from '../../types/localDb'
import {
  createLocalStorageBackend,
  createUnavailableBackend,
  openIdbBackend,
} from './localDb.backends'
import { LOCAL_DB_OPEN_TIMEOUT_MS } from './localDb.constants'
import { copyLegacyStorage } from './localDb.migration'
import { renameOldBackendKeys, renameOldLocalStorageKeys } from './localDb.rename'
import { isQuotaError, readGlobalLocalStorage, withTimeout } from './localDb.utils'

// Almacenamiento local de la app (borrador, disenos de PDF y bancos del simulador) en IndexedDB.
// Al arrancar se abre, se hace la copia unica desde localStorage y todo se carga en un espejo en
// memoria. Leer es sincrono (del espejo) y escribir es asincrono: el espejo cambia en el acto y
// IndexedDB guarda despues. Asi un lector, como la miniatura que lee el diseno justo al volver del
// disenador, ve lo ultimo escrito aunque IndexedDB aun no haya confirmado.
// El tema y el rendimiento NO pasan por aqui (ver constants/storageKeys).
// Trampa: el espejo devuelve la misma referencia que se escribio, sin copiar. Ningun lector puede
// mutar lo que lee (las migraciones y los esquemas ya construyen objetos nuevos).

const mirror: Map<string, unknown> = new Map()
let backend: LocalBackend | null = null
let booting: Promise<LocalBackendKind> | null = null

async function chooseBackend(): Promise<LocalBackend> {
  if (typeof indexedDB !== 'undefined') {
    try {
      return await withTimeout(openIdbBackend(indexedDB), LOCAL_DB_OPEN_TIMEOUT_MS)
    } catch {
      // Cae al respaldo: modo privado de Safari, perfil roto, open colgado.
    }
  }

  const storage: Storage | null = readGlobalLocalStorage()

  return storage ? createLocalStorageBackend(storage) : createUnavailableBackend()
}

async function runBoot(options: LocalDbBootOptions): Promise<LocalBackendKind> {
  const chosen: LocalBackend = options.backend ?? (await chooseBackend())
  const legacy: Storage | null =
    options.legacy !== undefined ? options.legacy : readGlobalLocalStorage()

  // Primero el cambio de nombre de las claves (form-orchestrator- a formmaker-), para que la copia
  // y la carga ya vean los nombres nuevos.
  renameOldLocalStorageKeys(legacy)
  try {
    await renameOldBackendKeys(chosen)
  } catch {
    // Lo que no se renombro queda con el nombre viejo: el proximo arranque lo reintenta.
  }

  try {
    await copyLegacyStorage(chosen, legacy)
  } catch {
    // Sin borrar nada ni marcar: el proximo arranque lo reintenta.
  }

  try {
    const stored: Map<string, unknown> = await chosen.getAll()
    // Lo escrito antes de terminar el arranque es mas nuevo que lo guardado: gana.
    for (const [key, value] of stored) if (!mirror.has(key)) mirror.set(key, value)
  } catch {
    // Sin poder leer, la sesion empieza vacia.
  }

  backend = chosen

  return chosen.kind
}

// Idempotente: StrictMode monta dos veces y cada guardado lo espera.
export function bootLocalDb(options: LocalDbBootOptions = {}): Promise<LocalBackendKind> {
  if (booting === null) booting = runBoot(options)

  return booting
}

// undefined si no hay nada (o si aun no arranco: quien lee espera a bootLocalDb).
export function readLocal(key: string): unknown {
  return mirror.get(key)
}

export function localKeysWithPrefix(prefix: string): string[] {
  return [...mirror.keys()].filter((key) => key.startsWith(prefix))
}

// Nunca lanza. Con el cupo lleno o sin almacenamiento el espejo se queda con el valor nuevo (es lo
// que la persona esta viendo) y se avisa por el resultado. Las transacciones del mismo store se
// ejecutan en el orden en que se crean: dos guardados seguidos de una clave terminan con el ultimo.
export async function writeLocal(key: string, value: unknown): Promise<LocalWriteResult> {
  mirror.set(key, value)

  try {
    await bootLocalDb()
    await backend?.put(key, value)

    return { ok: true }
  } catch (error) {
    return { ok: false, reason: isQuotaError(error) ? 'quota' : 'failed' }
  }
}

// Nunca lanza.
export async function removeLocal(key: string): Promise<void> {
  mirror.delete(key)

  try {
    await bootLocalDb()
    // La carga inicial pudo devolver la clave despues del primer borrado.
    mirror.delete(key)
    await backend?.remove(key)
  } catch {
    // Quedo en el almacenamiento: un borrador viejo que el proximo arranque ofrece de nuevo.
  }
}

// Para las pruebas: deja todo como antes de arrancar.
export function closeLocalDb(): void {
  backend?.close()
  backend = null
  booting = null
  mirror.clear()
}
