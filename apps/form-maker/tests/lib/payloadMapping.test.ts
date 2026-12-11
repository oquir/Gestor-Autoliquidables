import { describe, expect, it } from 'vitest'
import { PAYLOAD_SCHEMA, RIT_PAYLOAD_SCHEMA } from '../../src/constants/payloadSchema'
import {
  buildMappingTree,
  fieldMatchesLeaf,
  findOrphanBindings,
  summarizeAttachments,
  summarizeConcepts,
  toPlainSummary,
} from '../../src/lib/payloadMapping/payloadMapping'
import { fieldMatchesSchemaType } from '../../src/lib/payloadMapping/payloadMapping.utils'
import {
  arrayPaths,
  flattenLeaves,
  flattenSelectableLeaves,
  payloadSchemaFor,
  resolveLeaf,
  resolveLeafType,
} from '../../src/lib/payloadSchema/payloadSchema'
import type { SchemaNode } from '../../src/types'
import { makeField } from '../helpers/canvasFixtures'

const SCHEMA: SchemaNode = {
  key: 'root',
  type: 'object',
  children: [
    { key: 'periodoAnio', type: 'number' },
    { key: 'radicado', type: 'number', providedByHost: true },
    {
      key: 'contribuyente',
      type: 'object',
      children: [{ key: 'nombre', type: 'string' }],
    },
    {
      key: 'actividades',
      type: 'array',
      items: {
        key: 'actividad',
        type: 'object',
        children: [{ key: 'ingreso', type: 'number' }],
      },
    },
  ],
}

describe('el contrato', () => {
  it('aplana las hojas con su ruta; las de un array con []', () => {
    expect(flattenLeaves(SCHEMA).map((leaf) => leaf.path)).toEqual([
      'periodoAnio',
      'radicado',
      'contribuyente.nombre',
      'actividades[].ingreso',
    ])
    expect(arrayPaths(SCHEMA)).toEqual(['actividades'])
  })

  it('solo se ofrecen las hojas del ámbito y nunca las del aplicativo', () => {
    expect(flattenSelectableLeaves(SCHEMA).map((leaf) => leaf.path)).toEqual([
      'periodoAnio',
      'contribuyente.nombre',
    ])
    expect(flattenSelectableLeaves(SCHEMA, 'actividades').map((leaf) => leaf.path)).toEqual([
      'actividades[].ingreso',
    ])
  })

  it('resuelve una ruta o da null', () => {
    expect(resolveLeafType(SCHEMA, 'contribuyente.nombre')).toBe('string')
    expect(resolveLeaf(SCHEMA, 'no.existe')).toBeNull()
  })

  it('el contrato real del ICA tiene las rutas que usa la plantilla', () => {
    for (const path of [
      'periodoAnio',
      'contribuyente.idTipoPersona',
      'actividades[].idActividad',
      'impuestoACargo.totalImpuestoACargo',
      'totalDeclaracion.interesMora',
    ]) {
      expect(resolveLeaf(PAYLOAD_SCHEMA, path)).not.toBeNull()
    }
  })
})

describe('el contrato del RIT', () => {
  it('cada tipo tiene su contrato; sin tipo, el del ICA', () => {
    expect(payloadSchemaFor('rit_inscripcion')).toBe(RIT_PAYLOAD_SCHEMA)
    expect(payloadSchemaFor('rit_cancelacion')).toBe(RIT_PAYLOAD_SCHEMA)
    expect(payloadSchemaFor('industria_comercio')).toBe(PAYLOAD_SCHEMA)
    expect(payloadSchemaFor(null)).toBe(PAYLOAD_SCHEMA)
  })

  it('tiene las hojas de la solicitud y sus dos arrays', () => {
    for (const path of [
      'idTipoDocumento',
      'numeroDocumento',
      'nombreCompleto',
      'idCiudad',
      'idActividadEconomica',
      'establecimientosComercio[].matriculaMercantil',
      'responsablesLegales[].idTipoRepresentante',
      'responsablesLegales[].numeroDocumento',
    ]) {
      expect(resolveLeaf(RIT_PAYLOAD_SCHEMA, path)).not.toBeNull()
    }
    expect(arrayPaths(RIT_PAYLOAD_SCHEMA)).toEqual([
      'establecimientosComercio',
      'responsablesLegales',
    ])
  })

  it('el municipio y el tipo de solicitud los pone el aplicativo; los adjuntos no son hojas', () => {
    const selectable: string[] = flattenSelectableLeaves(RIT_PAYLOAD_SCHEMA).map(
      (leaf) => leaf.path,
    )

    expect(resolveLeaf(RIT_PAYLOAD_SCHEMA, 'codigoMunicipio')).not.toBeNull()
    expect(selectable).not.toContain('codigoMunicipio')
    expect(selectable).not.toContain('idTipoSolicitud')
    expect(resolveLeaf(RIT_PAYLOAD_SCHEMA, 'archivosAdjuntos')).toBeNull()
  })

  it('una ruta del ICA es huerfana en el RIT', () => {
    const field = makeField('text', 'doc', {
      apiBinding: { kind: 'mapped', path: 'contribuyente.numeroDocumento' },
    })

    expect(findOrphanBindings(RIT_PAYLOAD_SCHEMA, [field])).toHaveLength(1)
    expect(findOrphanBindings(PAYLOAD_SCHEMA, [field])).toEqual([])
  })
})

describe('tipos contra hojas', () => {
  it('un número va a hoja numérica; la casilla cuenta como número (0 o 1)', () => {
    expect(fieldMatchesSchemaType('number', 'number')).toBe(true)
    expect(fieldMatchesSchemaType('checkbox', 'number')).toBe(true)
    expect(fieldMatchesSchemaType('text', 'number')).toBe(false)
    expect(fieldMatchesSchemaType('calculated', 'string')).toBe(false)
  })

  it('un select contra una hoja numérica sigue avisando: hueco conocido', () => {
    expect(fieldMatchesSchemaType('select', 'number')).toBe(false)
  })

  it('un rango de fechas no entra en ninguna hoja escalar', () => {
    expect(fieldMatchesLeaf({ type: 'date', dateRange: true }, 'string')).toBe(false)
    expect(fieldMatchesLeaf({ type: 'date' }, 'string')).toBe(true)
  })
})

describe('el árbol de mapeo', () => {
  const fields = [
    makeField('number', 'anio', {
      label: 'Año',
      apiBinding: { kind: 'mapped', path: 'periodoAnio' },
    }),
    makeField('text', 'nombre', {
      label: 'Nombre',
      apiBinding: { kind: 'mapped', path: 'contribuyente.nombre' },
    }),
    makeField('text', 'rad', {
      label: 'Radicado',
      apiBinding: { kind: 'mapped', path: 'radicado' },
    }),
    makeField('text', 'huerfano', {
      label: 'Huérfano',
      apiBinding: { kind: 'mapped', path: 'viejo' },
    }),
  ]

  it('marca mapeados, sin mapear, del aplicativo y desajustes de tipo', () => {
    const tree = buildMappingTree(SCHEMA, [
      ...fields,
      makeField('text', 'mal', {
        label: 'Ingreso',
        apiBinding: { kind: 'mapped', path: 'actividades[].ingreso' },
      }),
    ])

    expect(toPlainSummary(tree)).toEqual({
      periodoAnio: '← Año',
      radicado: '⚠ lo define el aplicativo receptor (Radicado apunta acá)',
      contribuyente: { nombre: '← Nombre' },
      actividades: [{ ingreso: '← Ingreso (⚠ tipo)' }],
    })
  })

  it('sin mapear y sin conflicto', () => {
    expect(toPlainSummary(buildMappingTree(SCHEMA, []))).toEqual({
      periodoAnio: '— sin mapear —',
      radicado: '— lo define el aplicativo receptor —',
      contribuyente: { nombre: '— sin mapear —' },
      actividades: [{ ingreso: '— sin mapear —' }],
    })
  })

  it('findOrphanBindings encuentra las rutas que no existen', () => {
    expect(findOrphanBindings(SCHEMA, fields)).toEqual([
      { fieldId: 'id-huerfano', fieldLabel: 'Huérfano', path: 'viejo' },
    ])
  })

  it('summarizeConcepts avisa los que no tienen id o lo repiten', () => {
    expect(summarizeConcepts([])).toBe('— ninguno —')
    expect(
      summarizeConcepts([
        makeField('number', 'a', {
          label: 'Valor',
          apiBinding: { kind: 'concept', idConcepto: 3 },
        }),
        makeField('text', 'b', { label: '', apiBinding: { kind: 'concept' } }),
        makeField('text', 'c', { label: 'C', apiBinding: { kind: 'concept', idConcepto: 4 } }),
        makeField('text', 'd', { label: 'D', apiBinding: { kind: 'concept', idConcepto: 4 } }),
      ]),
    ).toEqual([
      '← Valor · idConcepto 3 · numero',
      '⚠ b · sin idConcepto',
      '⚠ C · idConcepto 4 repetido',
      '⚠ D · idConcepto 4 repetido',
    ])
  })

  it('summarizeAttachments avisa los que no tienen id o lo repiten, y salta los que no son archivo', () => {
    expect(summarizeAttachments([])).toBe('— ninguno —')
    expect(
      summarizeAttachments([
        makeField('file', 'rut', {
          label: 'RUT',
          apiBinding: { kind: 'attachment', idTipoDocumentoAdjunto: 1 },
        }),
        makeField('file', 'sin', { label: '', apiBinding: { kind: 'attachment' } }),
        makeField('file', 'c', {
          label: 'C',
          apiBinding: { kind: 'attachment', idTipoDocumentoAdjunto: 2 },
        }),
        makeField('file', 'd', {
          label: 'D',
          apiBinding: { kind: 'attachment', idTipoDocumentoAdjunto: 2 },
        }),
        makeField('text', 'texto', {
          apiBinding: { kind: 'attachment', idTipoDocumentoAdjunto: 9 },
        }),
      ]),
    ).toEqual([
      '← RUT · idTipoDocumentoAdjunto 1',
      '⚠ sin · sin idTipoDocumentoAdjunto',
      '⚠ C · idTipoDocumentoAdjunto 2 repetido',
      '⚠ D · idTipoDocumentoAdjunto 2 repetido',
    ])
  })
})
