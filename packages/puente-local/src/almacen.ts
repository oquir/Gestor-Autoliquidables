import {
  ALMACEN_DECLARACIONES,
  ALMACEN_FORMULARIOS,
  ALMACEN_MUNICIPIOS,
  BASE_NOMBRE,
  BASE_VERSION,
  CANAL_CAMBIOS,
  clavePublicacion,
} from './constantes'
import type {
  DeclaracionGuardada,
  FormularioPublicado,
  MunicipioPuente,
  Operaciones,
} from './tipos'

// La base compartida. Solo la abre el origen del puente (el dashboard) y, desde fuera, se llega a
// ella por mensajes. Es lo único del paquete que toca IndexedDB.

function abrirBase(idb: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolver, rechazar) => {
    const peticion: IDBOpenDBRequest = idb.open(BASE_NOMBRE, BASE_VERSION)

    peticion.onupgradeneeded = () => {
      const base: IDBDatabase = peticion.result
      base.createObjectStore(ALMACEN_FORMULARIOS, { keyPath: 'clave' })
      base.createObjectStore(ALMACEN_MUNICIPIOS, { keyPath: 'daneCode' })
      base.createObjectStore(ALMACEN_DECLARACIONES, { keyPath: 'id' })
    }
    peticion.onsuccess = () => resolver(peticion.result)
    peticion.onerror = () => rechazar(peticion.error ?? new Error('No se pudo abrir la base.'))
  })
}

function pedir<T>(peticion: IDBRequest<T>): Promise<T> {
  return new Promise((resolver, rechazar) => {
    peticion.onsuccess = () => resolver(peticion.result)
    peticion.onerror = () => rechazar(peticion.error ?? new Error('Falló la operación.'))
  })
}

function terminar(transaccion: IDBTransaction): Promise<void> {
  return new Promise((resolver, rechazar) => {
    transaccion.oncomplete = () => resolver()
    transaccion.onerror = () => rechazar(transaccion.error ?? new Error('Falló la transacción.'))
    transaccion.onabort = () =>
      rechazar(transaccion.error ?? new Error('Se canceló la transacción.'))
  })
}

function avisarCambio(op: string): void {
  if (typeof BroadcastChannel === 'undefined') return

  const canal: BroadcastChannel = new BroadcastChannel(CANAL_CAMBIOS)
  canal.postMessage({ op })
  canal.close()
}

export function crearAlmacen(idb: IDBFactory = indexedDB): Operaciones {
  let base: Promise<IDBDatabase> | null = null
  const obtener = (): Promise<IDBDatabase> => (base ??= abrirBase(idb))

  return {
    async publicarFormulario({ codigoMunicipio, impuesto, formulario }) {
      const clave: string = clavePublicacion(codigoMunicipio, impuesto)
      const transaccion: IDBTransaction = (await obtener()).transaction(
        ALMACEN_FORMULARIOS,
        'readwrite',
      )
      const almacen: IDBObjectStore = transaccion.objectStore(ALMACEN_FORMULARIOS)
      const previa: FormularioPublicado | undefined = await pedir(almacen.get(clave))
      const nueva: FormularioPublicado = {
        clave,
        codigoMunicipio,
        impuesto,
        formulario,
        publicadoEn: new Date().toISOString(),
        version: (previa?.version ?? 0) + 1,
      }

      almacen.put(nueva)
      await terminar(transaccion)
      avisarCambio('publicarFormulario')

      return nueva
    },

    async leerFormulario(codigoMunicipio, impuesto) {
      const transaccion: IDBTransaction = (await obtener()).transaction(ALMACEN_FORMULARIOS)
      const encontrado: FormularioPublicado | undefined = await pedir(
        transaccion
          .objectStore(ALMACEN_FORMULARIOS)
          .get(clavePublicacion(codigoMunicipio, impuesto)),
      )

      return encontrado ?? null
    },

    async listarFormularios() {
      const transaccion: IDBTransaction = (await obtener()).transaction(ALMACEN_FORMULARIOS)

      return pedir(transaccion.objectStore(ALMACEN_FORMULARIOS).getAll())
    },

    async guardarMunicipios(municipios: MunicipioPuente[]) {
      const transaccion: IDBTransaction = (await obtener()).transaction(
        ALMACEN_MUNICIPIOS,
        'readwrite',
      )
      const almacen: IDBObjectStore = transaccion.objectStore(ALMACEN_MUNICIPIOS)

      // Reemplaza todo: un municipio que el dashboard ya no tiene no debe seguir resolviéndose.
      almacen.clear()
      for (const municipio of municipios) almacen.put(municipio)
      await terminar(transaccion)
      avisarCambio('guardarMunicipios')
    },

    async leerMunicipio(daneCode) {
      const transaccion: IDBTransaction = (await obtener()).transaction(ALMACEN_MUNICIPIOS)
      const encontrado: MunicipioPuente | undefined = await pedir(
        transaccion.objectStore(ALMACEN_MUNICIPIOS).get(daneCode),
      )

      return encontrado ?? null
    },

    async guardarDeclaracion({ codigoMunicipio, impuesto, payload }) {
      const declaracion: DeclaracionGuardada = {
        id: crypto.randomUUID(),
        codigoMunicipio,
        impuesto,
        payload,
        enviadaEn: new Date().toISOString(),
      }
      const transaccion: IDBTransaction = (await obtener()).transaction(
        ALMACEN_DECLARACIONES,
        'readwrite',
      )

      transaccion.objectStore(ALMACEN_DECLARACIONES).put(declaracion)
      await terminar(transaccion)
      avisarCambio('guardarDeclaracion')

      return declaracion
    },

    async listarDeclaraciones() {
      const transaccion: IDBTransaction = (await obtener()).transaction(ALMACEN_DECLARACIONES)

      return pedir(transaccion.objectStore(ALMACEN_DECLARACIONES).getAll())
    },
  }
}
