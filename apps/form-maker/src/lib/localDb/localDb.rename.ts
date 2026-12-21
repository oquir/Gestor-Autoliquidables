import { KEY_PREFIX, OLD_KEY_PREFIX } from '../../constants/storageKeys'
import type { LocalBackend } from '../../types/localDb'

// Renombra las claves con el prefijo viejo al nuevo. Lo que ya existe con el nombre nuevo manda:
// la clave vieja se descarta. Idempotente: sin claves viejas no hace nada.

function newKeyFor(oldKey: string): string {
  return `${KEY_PREFIX}${oldKey.slice(OLD_KEY_PREFIX.length)}`
}

// Sincrono: el tema y el rendimiento se leen antes de pintar. Si no cabe, la clave vieja vuelve a
// su sitio y el proximo arranque lo reintenta.
export function renameOldLocalStorageKeys(storage: Storage | null): void {
  if (storage === null) return

  try {
    const oldKeys: string[] = []
    for (let index: number = 0; index < storage.length; index += 1) {
      const key: string | null = storage.key(index)
      if (key !== null && key.startsWith(OLD_KEY_PREFIX)) oldKeys.push(key)
    }

    for (const oldKey of oldKeys) {
      const value: string | null = storage.getItem(oldKey)
      const newKey: string = newKeyFor(oldKey)
      storage.removeItem(oldKey)
      if (value === null || storage.getItem(newKey) !== null) continue

      try {
        storage.setItem(newKey, value)
      } catch {
        storage.setItem(oldKey, value)
      }
    }
  } catch {
    // localStorage bloqueado: no hay nada que renombrar.
  }
}

// La clave vieja se borra solo despues de que la nueva quedo escrita.
export async function renameOldBackendKeys(backend: LocalBackend): Promise<void> {
  const stored: Map<string, unknown> = await backend.getAll()

  for (const [oldKey, value] of stored) {
    if (!oldKey.startsWith(OLD_KEY_PREFIX)) continue

    const newKey: string = newKeyFor(oldKey)
    if (!stored.has(newKey)) await backend.put(newKey, value)
    await backend.remove(oldKey)
  }
}
