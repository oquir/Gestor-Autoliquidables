import { PuenteNoDisponible } from '@autoliquidables/puente-local'
import type { FormularioPublicado, Operaciones } from '@autoliquidables/puente-local'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FAKE_API_DELAY_MS } from '../../src/lib/fakeApi/fakeApi.constants'
import { MUNICIPIO_DEMO } from '../../src/lib/formUpload/formUpload.constants'
import { readMunicipioParam, uploadFormExport } from '../../src/lib/formUpload/formUpload'
import type { FormExport } from '../../src/types/exportForm'
import { buildIcaExport } from '../helpers/runtimeHarness'

// El puente real (iframe + postMessage) solo existe en un navegador: aca se reemplaza por un cliente
// falso con la misma interfaz. Lo que se prueba es la decision de Subir, no el transporte.

type Publicar = Operaciones['publicarFormulario']

function clienteFalso(publicar: Publicar): Operaciones {
  return { publicarFormulario: publicar } as Operaciones
}

const respuesta = (version: number): FormularioPublicado => ({
  clave: 'x',
  codigoMunicipio: 'x',
  impuesto: 'industria_comercio',
  formulario: {},
  publicadoEn: '2026-11-30T20:00:00.000Z',
  version,
})

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('readMunicipioParam', () => {
  it('lee ?municipio= y le quita los espacios', () => {
    expect(readMunicipioParam('?municipio= 25612 ')).toBe('25612')
  })

  it('sin parametro, o vacio, usa el municipio de la demo', () => {
    expect(readMunicipioParam('')).toBe(MUNICIPIO_DEMO)
    expect(readMunicipioParam('?municipio=')).toBe(MUNICIPIO_DEMO)
    expect(readMunicipioParam('?impuesto=autorretencion')).toBe(MUNICIPIO_DEMO)
  })
})

describe('uploadFormExport', () => {
  it('publica por municipio e impuesto del formulario y devuelve la version', async () => {
    const formulario: FormExport = buildIcaExport()
    const publicar = vi.fn<Publicar>().mockResolvedValue(respuesta(3))

    const result = await uploadFormExport(formulario, {
      search: '?municipio=25612',
      cliente: clienteFalso(publicar),
    })

    expect(publicar).toHaveBeenCalledWith({
      codigoMunicipio: '25612',
      impuesto: 'industria_comercio',
      formulario,
    })
    expect(result).toMatchObject({ mode: 'publicado', codigoMunicipio: '25612', version: 3 })
    expect(result.bytes).toBeGreaterThan(0)
  })

  it('no manda el borrador del constructor: publica el contrato tal cual', async () => {
    const publicar = vi.fn<Publicar>().mockResolvedValue(respuesta(1))

    await uploadFormExport(buildIcaExport(), { search: '', cliente: clienteFalso(publicar) })

    const enviado = publicar.mock.calls[0][0].formulario as Record<string, unknown>
    expect(Object.keys(enviado).sort()).toEqual(['formSchema', 'projectMeta', 'setupConfig'])
  })

  it('sin parametro publica para el municipio de la demo', async () => {
    const publicar = vi.fn<Publicar>().mockResolvedValue(respuesta(1))

    await uploadFormExport(buildIcaExport(), { search: '', cliente: clienteFalso(publicar) })

    expect(publicar.mock.calls[0][0].codigoMunicipio).toBe(MUNICIPIO_DEMO)
  })

  it('sin dashboard cae a la subida simulada y lo dice', async () => {
    const publicar = vi.fn<Publicar>().mockRejectedValue(new PuenteNoDisponible())

    const pendiente = uploadFormExport(buildIcaExport(), {
      search: '?municipio=25612',
      cliente: clienteFalso(publicar),
    })
    await vi.advanceTimersByTimeAsync(FAKE_API_DELAY_MS)
    const result = await pendiente

    expect(result).toMatchObject({ mode: 'simulado', codigoMunicipio: '25612' })
    expect(result.version).toBeUndefined()
  })

  it('un error que no es de puente caido se propaga, no se simula', async () => {
    const publicar = vi.fn<Publicar>().mockRejectedValue(new Error('DataCloneError'))

    await expect(
      uploadFormExport(buildIcaExport(), { search: '', cliente: clienteFalso(publicar) }),
    ).rejects.toThrow('DataCloneError')
  })

  it('rechaza un formulario sin tipo de impuesto y no toca el puente', async () => {
    const formulario: FormExport = buildIcaExport()
    formulario.projectMeta.formType = null
    const publicar = vi.fn<Publicar>()

    await expect(
      uploadFormExport(formulario, { search: '', cliente: clienteFalso(publicar) }),
    ).rejects.toThrow('tipo de impuesto')
    expect(publicar).not.toHaveBeenCalled()
  })
})
