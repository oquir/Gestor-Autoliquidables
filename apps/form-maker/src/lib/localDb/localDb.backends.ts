import {
  LEGACY_STORAGE_KEYS,
  PDF_DESIGN_KEY_PREFIX,
  RIT_DRAFT_KEYS,
} from '../../constants/storageKeys'
import type { LocalBackend, MemoryBackendOptions } from '../../types/localDb'
import { LOCAL_DB_NAME, LOCAL_DB_STORE, LOCAL_DB_VERSION } from './localDb.constants'
import { parseOrRaw } from './localDb.utils'

// Quien guarda de verdad. Todos hablan el mismo idioma (leer todo al arrancar, poner, quitar) para
// que localDb.ts no sepa cual esta debajo.

function createIdbBackend(db: IDBDatabase): LocalBackend {
  return {
    kind: 'indexeddb',
    // Resuelven en oncomplete y no en onsuccess: el error de cuota llega por el onabort.
    getAll: () =>
      new Promise<Map<string, unknown>>((resolve, reject) => {
        const found: Map<string, unknown> = new Map()
        const tx: IDBTransaction = db.transaction(LOCAL_DB_STORE, 'readonly')
        const request: IDBRequest<IDBCursorWithValue | null> = tx
          .objectStore(LOCAL_DB_STORE)
          .openCursor()

        request.onsuccess = () => {
          const cursor: IDBCursorWithValue | null = request.result
          if (!cursor) return
          found.set(String(cursor.key), cursor.value)
          cursor.continue()
        }
        tx.oncomplete = () => resolve(found)
        tx.onabort = () => reject(tx.error ?? new Error('Lectura cancelada.'))
      }),
    put: (key, value) =>
      new Promise<void>((resolve, reject) => {
        try {
          const tx: IDBTransaction = db.transaction(LOCAL_DB_STORE, 'readwrite')
          tx.oncomplete = () => resolve()
          tx.onabort = () => reject(tx.error ?? new Error('Escritura cancelada.'))
          // Puede lanzar DataCloneError, en el acto.
          tx.objectStore(LOCAL_DB_STORE).put(value, key)
        } catch (error) {
          reject(error)
        }
      }),
    remove: (key) =>
      new Promise<void>((resolve, reject) => {
        try {
          const tx: IDBTransaction = db.transaction(LOCAL_DB_STORE, 'readwrite')
          tx.oncomplete = () => resolve()
          tx.onabort = () => reject(tx.error ?? new Error('Borrado cancelado.'))
          tx.objectStore(LOCAL_DB_STORE).delete(key)
        } catch (error) {
          reject(error)
        }
      }),
    close: () => db.close(),
  }
}

// El factory se recibe para poder probarlo con fake-indexeddb, una instancia nueva por prueba.
export function openIdbBackend(factory: IDBFactory): Promise<LocalBackend> {
  return new Promise<LocalBackend>((resolve, reject) => {
    let request: IDBOpenDBRequest
    try {
      request = factory.open(LOCAL_DB_NAME, LOCAL_DB_VERSION)
    } catch (error) {
      reject(error)
      return
    }

    request.onupgradeneeded = () => {
      const db: IDBDatabase = request.result
      if (!db.objectStoreNames.contains(LOCAL_DB_STORE)) db.createObjectStore(LOCAL_DB_STORE)
    }
    request.onerror = () => reject(request.error ?? new Error('No se pudo abrir IndexedDB.'))
    request.onsuccess = () => {
      const db: IDBDatabase = request.result
      // Otra pestana pide subir la version: soltar la base en vez de bloquearla.
      db.onversionchange = () => db.close()
      resolve(createIdbBackend(db))
    }
    // onblocked no rechaza: lo cubre el tiempo limite.
  })
}

// El respaldo: igual que antes. Solo lee las claves de datos, nunca el tema ni el rendimiento.
export function createLocalStorageBackend(storage: Storage): LocalBackend {
  return {
    kind: 'localstorage',
    getAll: () => {
      const found: Map<string, unknown> = new Map()
      const keys: string[] = [...LEGACY_STORAGE_KEYS, ...Object.values(RIT_DRAFT_KEYS)]
      for (let index: number = 0; index < storage.length; index += 1) {
        const key: string | null = storage.key(index)
        if (key !== null && key.startsWith(PDF_DESIGN_KEY_PREFIX)) keys.push(key)
      }
      for (const key of keys) {
        const raw: string | null = storage.getItem(key)
        if (raw !== null) found.set(key, parseOrRaw(raw))
      }

      return Promise.resolve(found)
    },
    put: (key, value) => {
      try {
        storage.setItem(key, JSON.stringify(value))
        return Promise.resolve()
      } catch (error) {
        return Promise.reject(error)
      }
    },
    remove: (key) => {
      try {
        storage.removeItem(key)
        return Promise.resolve()
      } catch (error) {
        return Promise.reject(error)
      }
    },
    close: () => undefined,
  }
}

// Sin ningun almacenamiento la sesion sigue con el espejo; cada guardado falla y muestra el aviso
// de siempre ("Exporta el formulario").
export function createUnavailableBackend(): LocalBackend {
  const unavailable: Error = new Error('No hay almacenamiento disponible.')

  return {
    kind: 'unavailable',
    getAll: () => Promise.resolve(new Map<string, unknown>()),
    put: () => Promise.reject(unavailable),
    remove: () => Promise.reject(unavailable),
    close: () => undefined,
  }
}

// Solo para las pruebas (viven en tests/, que importa de aqui). Con cuota, put rechaza con el mismo
// QuotaExceededError del navegador; el tamano se mide con JSON.stringify.
export function createMemoryBackend(options: MemoryBackendOptions = {}): LocalBackend {
  const data: Map<string, unknown> = new Map(Object.entries(options.initial ?? {}))
  const quota: number | null = options.quotaBytes ?? null

  function usedExcept(skipKey: string): number {
    return [...data.entries()]
      .filter(([key]) => key !== skipKey)
      .reduce((total, [key, value]) => total + key.length + JSON.stringify(value).length, 0)
  }

  return {
    kind: 'memory',
    getAll: () => Promise.resolve(new Map(data)),
    put: (key, value) => {
      const size: number = key.length + JSON.stringify(value).length
      if (quota !== null && usedExcept(key) + size > quota) {
        return Promise.reject(
          new DOMException('The quota has been exceeded.', 'QuotaExceededError'),
        )
      }
      data.set(key, structuredClone(value))

      return Promise.resolve()
    },
    remove: (key) => {
      data.delete(key)

      return Promise.resolve()
    },
    close: () => undefined,
  }
}
