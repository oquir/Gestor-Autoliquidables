// Solo desarrollo. La recarga en caliente de Vite re-ejecuta el modulo de un store (al editarlo a el
// o algo que importa) y crea una instancia nueva; un listener de teclado registrado antes sigue
// leyendo la vieja y los atajos dejan de responder sin error. Cada store se registra al crearse y
// los atajos comparan la suya contra la ultima. El registro vive en globalThis: sobrevive a que se
// re-ejecute este mismo modulo.

const REGISTRY_KEY: string = '__formMakerDevStores'

type StoreRegistry = Record<string, unknown>

function storeRegistry(): StoreRegistry {
  const holder: Record<string, StoreRegistry | undefined> = globalThis as unknown as Record<
    string,
    StoreRegistry | undefined
  >
  const existing: StoreRegistry | undefined = holder[REGISTRY_KEY]
  if (existing) return existing

  const created: StoreRegistry = {}
  holder[REGISTRY_KEY] = created
  return created
}

export function registerDevStore(name: string, store: unknown): void {
  if (!import.meta.env.DEV) return
  storeRegistry()[name] = store
}

// true (y el aviso en consola) cuando el store que recibe ya no es el ultimo creado con ese nombre.
export function warnIfStaleStore(name: string, store: unknown): boolean {
  if (!import.meta.env.DEV) return false

  const latest: unknown = storeRegistry()[name]
  if (latest === undefined || latest === store) return false

  console.error(
    `[FormMaker] Los atajos de teclado quedaron leyendo una copia vieja de "${name}" despues de ` +
      'una recarga en caliente de Vite, y pueden no responder. Recarga la página (F5).',
  )
  return true
}

export function logShortcutError(error: unknown): void {
  console.error(
    '[FormMaker] Falló un atajo de teclado. Si acabas de editar código con la página abierta, ' +
      'recárgala (F5).',
    error,
  )
}
