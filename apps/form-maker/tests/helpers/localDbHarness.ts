import { bootLocalDb, closeLocalDb } from '../../src/lib/localDb/localDb'
import { createMemoryBackend } from '../../src/lib/localDb/localDb.backends'
import type { LocalBackend } from '../../src/types/localDb'

// El almacenamiento local de las pruebas: un backend en memoria, ya arrancado y sin copia desde
// localStorage. Cada llamada deja todo como antes (closeLocalDb) y vuelve a arrancar, asi una
// prueba no ve el espejo de la anterior. initial son las claves ya guardadas; quotaBytes hace que
// el guardado falle con QuotaExceededError al pasarse. La app nunca importa esto.
export async function bootMemoryDb(
  initial: Record<string, unknown> = {},
  quotaBytes: number | null = null,
): Promise<LocalBackend> {
  closeLocalDb()
  const backend: LocalBackend = createMemoryBackend({ initial, quotaBytes })
  await bootLocalDb({ backend, legacy: null })

  return backend
}
