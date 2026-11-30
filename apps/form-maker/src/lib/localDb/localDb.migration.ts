import { LEGACY_STORAGE_KEYS, PDF_DESIGN_KEY_PREFIX } from '../../constants/storageKeys'
import type { LocalBackend } from '../../types/localDb'
import { LEGACY_COPIED_KEY } from './localDb.constants'
import { parseOrRaw } from './localDb.utils'

// Copia una sola vez lo que la version anterior dejo en localStorage a IndexedDB. Las claves viejas
// se borran solo despues de que IndexedDB confirmo todas las escrituras y la marca: si algo falla a
// medias no se borra nada, y el proximo arranque lo reintenta. Nunca toca el tema ni el rendimiento.
// Con el respaldo en localStorage no hay nada que copiar.

function legacyKeys(legacy: Storage): string[] {
  const keys: string[] = [...LEGACY_STORAGE_KEYS]
  for (let index: number = 0; index < legacy.length; index += 1) {
    const key: string | null = legacy.key(index)
    if (key !== null && key.startsWith(PDF_DESIGN_KEY_PREFIX)) keys.push(key)
  }

  return keys
}

export async function copyLegacyStorage(
  backend: LocalBackend,
  legacy: Storage | null,
): Promise<void> {
  if (legacy === null || backend.kind !== 'indexeddb') return

  const existing: Map<string, unknown> = await backend.getAll()
  if (existing.has(LEGACY_COPIED_KEY)) return

  const copied: string[] = []
  for (const key of legacyKeys(legacy)) {
    const raw: string | null = legacy.getItem(key)
    if (raw === null) continue

    // Lo que IndexedDB ya tiene manda: no se pisa con algo mas viejo.
    if (!existing.has(key)) await backend.put(key, parseOrRaw(raw))
    copied.push(key)
  }

  await backend.put(LEGACY_COPIED_KEY, new Date().toISOString())
  for (const key of copied) legacy.removeItem(key)
}
