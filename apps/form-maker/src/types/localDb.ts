// Almacenamiento local (lib/localDb): quien guarda es un backend, y el resto de la app solo ve el
// espejo en memoria. memory es solo para las pruebas.
export type LocalBackendKind = 'indexeddb' | 'localstorage' | 'unavailable' | 'memory'

export interface LocalBackend {
  kind: LocalBackendKind
  getAll: () => Promise<Map<string, unknown>>
  put: (key: string, value: unknown) => Promise<void>
  remove: (key: string) => Promise<void>
  close: () => void
}

export type LocalWriteResult = { ok: true } | { ok: false; reason: 'quota' | 'failed' }

export interface LocalDbBootOptions {
  // Para las pruebas: sin esto se elige solo (IndexedDB, localStorage o ninguno).
  backend?: LocalBackend
  // De donde se copia la primera vez. undefined: el localStorage del navegador; null: de ninguno.
  legacy?: Storage | null
}

export interface MemoryBackendOptions {
  quotaBytes?: number | null
  initial?: Record<string, unknown>
}
