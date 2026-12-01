import { CANAL, ENFRIAMIENTO_MS, TIEMPO_ESPERA_MS, URL_PUENTE_POR_DEFECTO } from './constantes'
import type { NombreOperacion, Operaciones, RespuestaPuente, SolicitudPuente } from './tipos'

// El lado de FormMaker y del consumidor: habla con el puente por un iframe oculto. Si el dashboard
// no está corriendo no hay a quién preguntarle: cada operación rechaza con PuenteNoDisponible y
// quien llama decide qué hacer (FormMaker simula la subida; el consumidor usa el formulario de
// fábrica).

export class PuenteNoDisponible extends Error {
  constructor() {
    super('El puente local no responde: ¿está corriendo el dashboard?')
    this.name = 'PuenteNoDisponible'
  }
}

export interface OpcionesCliente {
  url?: string
  tiempoEsperaMs?: number
}

export function crearCliente({
  url = URL_PUENTE_POR_DEFECTO,
  tiempoEsperaMs = TIEMPO_ESPERA_MS,
}: OpcionesCliente = {}): Operaciones {
  const origenPuente: string = new URL(url).origin
  let marco: Promise<HTMLIFrameElement> | null = null
  let caidoHasta = 0

  function descartarMarco(): void {
    void marco?.then((elemento) => elemento.remove()).catch(() => {})
    marco = null
  }

  function fallar(): never {
    caidoHasta = Date.now() + ENFRIAMIENTO_MS
    descartarMarco()
    throw new PuenteNoDisponible()
  }

  function conectar(): Promise<HTMLIFrameElement> {
    marco ??= new Promise<HTMLIFrameElement>((resolver, rechazar) => {
      const elemento: HTMLIFrameElement = document.createElement('iframe')
      const temporizador = setTimeout(() => rechazar(new PuenteNoDisponible()), tiempoEsperaMs)

      elemento.src = url
      elemento.hidden = true
      elemento.title = 'Puente local'
      elemento.setAttribute('aria-hidden', 'true')
      elemento.onload = () => {
        clearTimeout(temporizador)
        resolver(elemento)
      }
      // documentElement y no body: así funciona aunque se llame antes de que el cuerpo exista.
      document.documentElement.append(elemento)
    })

    return marco
  }

  function llamar(op: NombreOperacion, args: unknown[]): Promise<unknown> {
    if (Date.now() < caidoHasta) return Promise.reject(new PuenteNoDisponible())

    return conectar().then(
      (elemento) =>
        new Promise<unknown>((resolver, rechazar) => {
          const id: string = crypto.randomUUID()
          const solicitud: SolicitudPuente = { canal: CANAL, id, op, args }

          const temporizador = setTimeout(() => {
            window.removeEventListener('message', alRecibir)
            try {
              fallar()
            } catch (error) {
              rechazar(error)
            }
          }, tiempoEsperaMs)

          function alRecibir(evento: MessageEvent): void {
            if (evento.origin !== origenPuente || evento.source !== elemento.contentWindow) return

            const dato = evento.data as RespuestaPuente | null
            if (dato?.canal !== CANAL || dato.id !== id) return

            clearTimeout(temporizador)
            window.removeEventListener('message', alRecibir)

            if (dato.ok) resolver(dato.result)
            else rechazar(new Error(dato.error))
          }

          window.addEventListener('message', alRecibir)
          elemento.contentWindow?.postMessage(solicitud, origenPuente)
        }),
      () => fallar(),
    )
  }

  const por = <N extends NombreOperacion>(op: N): Operaciones[N] =>
    ((...args: unknown[]) => llamar(op, args)) as Operaciones[N]

  return {
    publicarFormulario: por('publicarFormulario'),
    leerFormulario: por('leerFormulario'),
    listarFormularios: por('listarFormularios'),
    guardarMunicipios: por('guardarMunicipios'),
    leerMunicipio: por('leerMunicipio'),
    guardarDeclaracion: por('guardarDeclaracion'),
    listarDeclaraciones: por('listarDeclaraciones'),
  }
}

export function esPuenteNoDisponible(error: unknown): error is PuenteNoDisponible {
  return error instanceof PuenteNoDisponible
}
