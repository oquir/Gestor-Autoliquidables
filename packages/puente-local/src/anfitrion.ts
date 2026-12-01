import { crearAlmacen } from './almacen'
import { CANAL } from './constantes'
import type { NombreOperacion, Operaciones, RespuestaPuente, SolicitudPuente } from './tipos'

// El lado del dashboard: la página del puente (puente.html) escucha mensajes de FormMaker y del
// consumidor y los contesta con la base compartida. Se importa desde '@autoliquidables/puente-local/
// anfitrion', aparte del cliente, para que quien solo consume no cargue el código de la base.

export { crearAlmacen } from './almacen'

interface OpcionesAnfitrion {
  // Solo se contesta a estos orígenes (ej. http://localhost:5174). Cualquier otro se ignora.
  origenesPermitidos: string[]
  almacen?: Operaciones
}

function esSolicitud(dato: unknown, almacen: Operaciones): dato is SolicitudPuente {
  if (typeof dato !== 'object' || dato === null) return false
  const candidata = dato as Partial<SolicitudPuente>

  return (
    candidata.canal === CANAL &&
    typeof candidata.id === 'string' &&
    Array.isArray(candidata.args) &&
    typeof candidata.op === 'string' &&
    Object.hasOwn(almacen, candidata.op)
  )
}

// Devuelve la función que deja de escuchar.
export function iniciarAnfitrion({
  origenesPermitidos,
  almacen = crearAlmacen(),
}: OpcionesAnfitrion): () => void {
  const permitidos: Set<string> = new Set(origenesPermitidos)

  async function alRecibir(evento: MessageEvent): Promise<void> {
    if (!permitidos.has(evento.origin)) return
    if (!esSolicitud(evento.data, almacen)) return

    const { id, op, args } = evento.data
    const destino = evento.source as WindowProxy | null
    let respuesta: RespuestaPuente

    try {
      const operacion = almacen[op as NombreOperacion] as (
        ...argumentos: unknown[]
      ) => Promise<unknown>
      respuesta = { canal: CANAL, id, ok: true, result: await operacion(...args) }
    } catch (error) {
      respuesta = {
        canal: CANAL,
        id,
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      }
    }

    // Al origen que preguntó y no a '*': la respuesta lleva formularios completos.
    destino?.postMessage(respuesta, evento.origin)
  }

  const escuchar = (evento: MessageEvent): void => void alRecibir(evento)

  window.addEventListener('message', escuchar)

  return () => window.removeEventListener('message', escuchar)
}
