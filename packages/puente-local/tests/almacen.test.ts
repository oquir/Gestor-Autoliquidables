import { IDBFactory } from 'fake-indexeddb'
import { beforeEach, describe, expect, it } from 'vitest'
import { crearAlmacen } from '../src/almacen'
import type { Operaciones } from '../src/tipos'

let almacen: Operaciones

// Una base nueva por prueba: ninguna depende de lo que dejó otra.
beforeEach(() => {
  almacen = crearAlmacen(new IDBFactory())
})

describe('formularios', () => {
  it('publica por municipio e impuesto y empieza en la versión 1', async () => {
    const publicado = await almacen.publicarFormulario({
      codigoMunicipio: '05001',
      impuesto: 'industria_comercio',
      formulario: { a: 1 },
    })

    expect(publicado.clave).toBe('05001:industria_comercio')
    expect(publicado.version).toBe(1)
    expect(await almacen.leerFormulario('05001', 'industria_comercio')).toEqual(publicado)
  })

  it('sube la versión al publicar de nuevo la misma clave y deja la última', async () => {
    const entrada = { codigoMunicipio: '05001', impuesto: 'industria_comercio' }

    await almacen.publicarFormulario({ ...entrada, formulario: { etiqueta: 'vieja' } })
    const segunda = await almacen.publicarFormulario({
      ...entrada,
      formulario: { etiqueta: 'nueva' },
    })

    expect(segunda.version).toBe(2)
    expect((await almacen.leerFormulario('05001', 'industria_comercio'))?.formulario).toEqual({
      etiqueta: 'nueva',
    })
  })

  it('lleva la cuenta de cada clave por separado', async () => {
    await almacen.publicarFormulario({ codigoMunicipio: '05001', impuesto: 'a', formulario: 1 })
    await almacen.publicarFormulario({ codigoMunicipio: '05001', impuesto: 'a', formulario: 2 })
    const otro = await almacen.publicarFormulario({
      codigoMunicipio: '05088',
      impuesto: 'a',
      formulario: 3,
    })

    expect(otro.version).toBe(1)
    expect(await almacen.listarFormularios()).toHaveLength(2)
  })

  it('devuelve null si no hay nada publicado', async () => {
    expect(await almacen.leerFormulario('99999', 'industria_comercio')).toBeNull()
  })

  it('guarda el formulario tal cual, con arreglos y objetos anidados', async () => {
    const formulario = { formSchema: { steps: [{ rows: [{ fields: [{ name: 'nit' }] }] }] } }

    await almacen.publicarFormulario({ codigoMunicipio: '1', impuesto: 'x', formulario })

    expect((await almacen.leerFormulario('1', 'x'))?.formulario).toEqual(formulario)
  })
})

describe('municipios', () => {
  const medellin = { daneCode: '05001', name: 'Medellín', department: 'Antioquia', color: '#0a6' }
  const bello = { daneCode: '05088', name: 'Bello', department: 'Antioquia', color: '#06a' }

  it('guarda y lee por código DANE', async () => {
    await almacen.guardarMunicipios([medellin, bello])

    expect(await almacen.leerMunicipio('05088')).toEqual(bello)
    expect(await almacen.leerMunicipio('00000')).toBeNull()
  })

  it('reemplaza la lista entera: un municipio que ya no está deja de resolverse', async () => {
    await almacen.guardarMunicipios([medellin, bello])
    await almacen.guardarMunicipios([medellin])

    expect(await almacen.leerMunicipio('05088')).toBeNull()
    expect(await almacen.leerMunicipio('05001')).toEqual(medellin)
  })
})

describe('declaraciones', () => {
  it('guarda cada envío con su propio id y fecha', async () => {
    const entrada = { codigoMunicipio: '05001', impuesto: 'industria_comercio', payload: { x: 1 } }
    const primera = await almacen.guardarDeclaracion(entrada)
    const segunda = await almacen.guardarDeclaracion(entrada)

    expect(primera.id).not.toBe(segunda.id)
    expect(Number.isNaN(Date.parse(primera.enviadaEn))).toBe(false)
    expect(await almacen.listarDeclaraciones()).toHaveLength(2)
  })
})
