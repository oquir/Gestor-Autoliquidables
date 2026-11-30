// QuotaExceededError en Chrome y Safari; el de Firefox tiene otro nombre.
export function isQuotaError(error: unknown): boolean {
  if (typeof DOMException === 'undefined' || !(error instanceof DOMException)) return false

  return error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED'
}

// localStorage puede lanzar SecurityError con solo tocarlo (cookies bloqueadas).
export function readGlobalLocalStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

// Un valor que no es JSON valido se queda como texto: un borrador roto sigue dando "invalido" y el
// asistente avisa, igual que cuando se leia directo.
export function parseOrRaw(raw: string): unknown {
  try {
    return JSON.parse(raw)
  } catch {
    return raw
  }
}

// Falla si no responde a tiempo. Lo que llegue tarde se cierra: una base abierta de mas bloquearia
// una futura subida de version.
export function withTimeout<T extends { close: () => void }>(
  promise: Promise<T>,
  ms: number,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let timedOut: boolean = false
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => {
      timedOut = true
      reject(new Error('El almacenamiento no respondio a tiempo.'))
    }, ms)

    promise.then(
      (value) => {
        clearTimeout(timer)
        if (timedOut) value.close()
        else resolve(value)
      },
      (error: unknown) => {
        clearTimeout(timer)
        if (!timedOut) reject(error)
      },
    )
  })
}
