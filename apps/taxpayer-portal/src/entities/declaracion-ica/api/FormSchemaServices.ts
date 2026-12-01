import { esPuenteNoDisponible } from '@autoliquidables/puente-local'
import type { FormularioPublicado } from '@autoliquidables/puente-local'
import { puente } from '@shared/api'
import type { FormExport } from '@shared/types'
import type { RespuestaFormulario } from './FormSchemaServices.types'

const FORM_TYPE_ICA: string = 'industria_comercio'

// Lo mínimo para ejecutarlo: lo que FormMaker publica ya pasó por su revisión de exportación, pero
// la base es del navegador y alguien pudo dejar otra cosa.
function esFormExport(valor: unknown): valor is FormExport {
  if (typeof valor !== 'object' || valor === null) return false
  const candidato = valor as Partial<FormExport>

  return (
    Array.isArray(candidato.formSchema?.steps) &&
    typeof candidato.projectMeta === 'object' &&
    candidato.projectMeta !== null
  )
}

async function formularioDeEjemplo(): Promise<RespuestaFormulario> {
  // Dinámico para que los ~87 kB del ICA de fábrica vayan en su propio chunk, no en el inicial.
  const { formSchemaMock } = await import('./FormSchemaServices.mock')

  return { success: true, result: formSchemaMock, message: '', origen: 'ejemplo' }
}

// Sin backend: el formulario es el último que FormMaker publicó para este municipio (lo guarda el
// dashboard y se lee por el puente). Recargar la página basta para ver una nueva publicación. Sin
// publicación, o sin dashboard, se ejecuta el ICA de fábrica y la pantalla lo avisa.
const serviceGetFormSchemaIca = async (codigoMunicipio: string): Promise<RespuestaFormulario> => {
  if (!codigoMunicipio) {
    throw new Error('codigoMunicipio es requerido')
  }

  try {
    const publicado: FormularioPublicado | null = await puente.leerFormulario(
      codigoMunicipio,
      FORM_TYPE_ICA,
    )

    if (publicado && esFormExport(publicado.formulario)) {
      return {
        success: true,
        result: publicado.formulario,
        message: '',
        origen: 'publicado',
        version: publicado.version,
        publicadoEn: publicado.publicadoEn,
      }
    }

    if (publicado) {
      console.error('El formulario publicado no tiene la forma esperada; se usa el de ejemplo.')
    }
  } catch (error) {
    if (!esPuenteNoDisponible(error)) throw error
  }

  return formularioDeEjemplo()
}

export default serviceGetFormSchemaIca
