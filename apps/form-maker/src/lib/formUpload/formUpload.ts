// Subida del formulario. Sin back, "subir" es publicar: el JSON queda en la base compartida del
// dashboard (por el puente, packages/puente-local) y el consumidor lo carga al recargar. Si el
// dashboard no esta corriendo se cae a la peticion falsa de lib/fakeApi y el resultado lo dice
// (mode: 'simulado'): FormMaker sigue sirviendo solo, pero nada llega al consumidor.
import {
  crearCliente,
  esPuenteNoDisponible,
  type FormularioPublicado,
  type Operaciones,
} from '@autoliquidables/puente-local'
import type { FormExport } from '../../types/exportForm'
import type { FakeApiResponse, FormUploadResult } from '../../types/upload'
import { fakeApiPost } from '../fakeApi/fakeApi'
import { MUNICIPIO_DEMO, MUNICIPIO_PARAM } from './formUpload.constants'

const puente: Operaciones = crearCliente({ url: import.meta.env.VITE_PUENTE_URL })

// Recibe el texto y no window.location: sigue siendo pura. Vacio o ausente es el de la demo.
export function readMunicipioParam(search: string): string {
  return new URLSearchParams(search).get(MUNICIPIO_PARAM)?.trim() || MUNICIPIO_DEMO
}

interface UploadOptions {
  search?: string
  cliente?: Operaciones
}

export async function uploadFormExport(
  formulario: FormExport,
  { search = window.location.search, cliente = puente }: UploadOptions = {},
): Promise<FormUploadResult> {
  const impuesto: string | null = formulario.projectMeta.formType

  if (impuesto === null) {
    throw new Error(
      'El formulario no tiene tipo de impuesto: termine el asistente de configuración.',
    )
  }

  const codigoMunicipio: string = readMunicipioParam(search)
  // Se serializa igual que una peticion real: un formulario que no se pueda serializar falla aca.
  const bytes: number = new Blob([JSON.stringify(formulario)]).size

  try {
    const publicado: FormularioPublicado = await cliente.publicarFormulario({
      codigoMunicipio,
      impuesto,
      formulario,
    })

    return {
      formId: formulario.projectMeta.formId,
      mode: 'publicado',
      codigoMunicipio,
      version: publicado.version,
      uploadedAt: publicado.publicadoEn,
      bytes,
    }
  } catch (error) {
    if (!esPuenteNoDisponible(error)) throw error
  }

  const response: FakeApiResponse = await fakeApiPost(JSON.stringify(formulario))

  return { formId: formulario.projectMeta.formId, mode: 'simulado', codigoMunicipio, ...response }
}
