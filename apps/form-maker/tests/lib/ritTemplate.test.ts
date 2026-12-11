import { describe, expect, it } from 'vitest'
import { RIT_PAYLOAD_SCHEMA } from '../../src/constants/payloadSchema'
import { diagnoseForm } from '../../src/lib/formDiagnostics/formDiagnostics'
import { INVALID_ATTACHMENT_ID_MESSAGE } from '../../src/lib/formDiagnostics/formDiagnostics.constants'
import { resolveLeaf } from '../../src/lib/payloadSchema/payloadSchema'
import { buildInitialFormSteps } from '../../src/store/formStore.utils'
import type {
  CanvasField,
  FormProblem,
  FormStep,
  RitFormType,
  RuntimeValues,
} from '../../src/types'
import { exportSteps } from '../helpers/canvasFixtures'
import { runPipeline, type PipelineResult } from '../helpers/runtimeHarness'

// Los formularios de fabrica del RIT (lib/baseTemplate/baseTemplate.rit.ts), calcados del front
// del RIT. Se recorren de punta a punta: revision, export, calculo, validacion y payload.

function fieldsOf(steps: FormStep[]): CanvasField[] {
  return steps.flatMap((step) => step.rows.flatMap((row) => row.fields))
}

function byName(steps: FormStep[], name: string): CanvasField {
  const found: CanvasField | undefined = fieldsOf(steps).find((field) => field.name === name)
  if (!found) throw new Error(`No hay campo ${name}`)

  return found
}

function groupId(steps: FormStep[], name: string): string {
  for (const step of steps) {
    const group = step.groups?.find((candidate) => candidate.name === name)
    if (group) return group.id
  }

  throw new Error(`No hay grupo ${name}`)
}

function diagnose(formType: RitFormType): FormProblem[] {
  return diagnoseForm({
    formSteps: buildInitialFormSteps(formType),
    introSteps: [],
    formScript: '',
    formType,
  })
}

function pdf(name: string): File {
  return new File(['x'], name, { type: 'application/pdf' })
}

const PERSONA_NATURAL: RuntimeValues = {
  tipo_documento: '1',
  numero_documento: '1020304050',
  primer_nombre: 'Ana',
  segundo_nombre: '',
  primer_apellido: 'Pérez',
  segundo_apellido: 'Gómez',
  correo: 'ana@correo.com',
  telefono: '3001234567',
}

const UBICACION: RuntimeValues = {
  departamento: '25',
  municipio: '25875',
  direccion: 'Calle 10 # 5-20',
}

const RESPONSABLE: RuntimeValues = {
  tipo_representante: '1',
  tipo_documento_rl: '1',
  numero_documento_rl: '79123456',
  primer_nombre_rl: 'Luis',
  segundo_nombre_rl: '',
  primer_apellido_rl: 'Rojas',
  segundo_apellido_rl: '',
  correo_rl: 'luis@correo.com',
  telefono_rl: '3109876543',
}

function inscripcion(
  values: RuntimeValues,
  establecimientos: RuntimeValues[] = [],
  formType: RitFormType = 'rit_inscripcion',
): PipelineResult {
  const steps: FormStep[] = buildInitialFormSteps(formType)

  return runPipeline(
    steps,
    {
      ...PERSONA_NATURAL,
      ...UBICACION,
      archivo_camara: pdf('camara.pdf'),
      archivo_rut: pdf('rut.pdf'),
      actividad_principal: '64673',
      tiene_establecimiento: 'NO',
      fecha_inicio_actividades: '2026-01-15',
      archivo_doc_identidad_rl: pdf('cedula-rl.pdf'),
      cuenta_con_contador: 'NO',
      ...values,
    },
    {
      formType,
      groups: {
        [groupId(steps, 'establecimientos')]: establecimientos,
        [groupId(steps, 'responsables')]: [RESPONSABLE],
      },
    },
  )
}

describe('los formularios de fábrica del RIT', () => {
  it('cada trámite arranca con su plantilla; el ICA no cambia', () => {
    expect(buildInitialFormSteps('rit_inscripcion').map((step) => step.title)).toEqual([
      'Inicio',
      'Datos',
      'Documentos',
      'Datos',
      'Responsable',
      'Finalizar',
    ])
    expect(buildInitialFormSteps('rit_actualizacion')).toHaveLength(6)
    expect(buildInitialFormSteps('rit_cancelacion')).toHaveLength(4)
    expect(buildInitialFormSteps('industria_comercio')).toHaveLength(8)
    expect(buildInitialFormSteps('autorretencion')).toHaveLength(1)
  })

  it('la inscripción y la actualización salen limpias en la revisión', () => {
    expect(diagnose('rit_inscripcion')).toEqual([])
    expect(diagnose('rit_actualizacion')).toEqual([])
  })

  it('la cancelación solo bloquea por los cuatro adjuntos sin id', () => {
    const problems: FormProblem[] = diagnose('rit_cancelacion')

    expect(problems.map((problem) => problem.message)).toEqual(
      Array(4).fill(INVALID_ATTACHMENT_ID_MESSAGE),
    )
    expect(problems.every((problem) => problem.severity === 'error')).toBe(true)
  })

  it('cada ruta mapeada existe en el contrato del RIT y los nombres no se repiten', () => {
    for (const formType of ['rit_inscripcion', 'rit_actualizacion', 'rit_cancelacion'] as const) {
      const fields: CanvasField[] = fieldsOf(buildInitialFormSteps(formType))
      const names: string[] = fields.map((field) => field.name)

      expect(new Set(names).size).toBe(names.length)
      for (const field of fields) {
        if (field.apiBinding?.kind !== 'mapped') continue
        expect(resolveLeaf(RIT_PAYLOAD_SCHEMA, field.apiBinding.path), field.name).not.toBeNull()
      }
    }
  })

  it('los adjuntos de la inscripción llevan los ids del front, del 1 al 7, sin repetir', () => {
    const ids: (number | undefined)[] = fieldsOf(buildInitialFormSteps('rit_inscripcion')).flatMap(
      (field) =>
        field.apiBinding?.kind === 'attachment' ? [field.apiBinding.idTipoDocumentoAdjunto] : [],
    )

    expect([...ids].sort()).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('la actualización cambia rótulos, no el contrato', () => {
    const inscripcion: FormStep[] = buildInitialFormSteps('rit_inscripcion')
    const actualizacion: FormStep[] = buildInitialFormSteps('rit_actualizacion')

    expect(byName(actualizacion, 'correo').label).toBe('Correo electrónico actualizado')
    expect(byName(inscripcion, 'correo').label).toBe('Correo electrónico')
    expect(byName(actualizacion, 'archivo_rut').label).toBe('RUT actualizado')
    expect(fieldsOf(actualizacion).map((field) => field.apiBinding)).toEqual(
      fieldsOf(inscripcion).map((field) => field.apiBinding),
    )
  })

  it('cada plantilla pide binding:attachment al consumidor', () => {
    for (const formType of ['rit_inscripcion', 'rit_actualizacion', 'rit_cancelacion'] as const) {
      expect(
        exportSteps(buildInitialFormSteps(formType), { formType }).projectMeta.requires,
      ).toContain('binding:attachment')
    }
  })
})

describe('la inscripción de punta a punta', () => {
  it('persona natural: pasa la validación y el nombre completo une los nombres', () => {
    const result: PipelineResult = inscripcion({})

    expect(result.validation.errors).toEqual({})
    expect(result.validation.issues).toEqual([])
    expect(result.payload).toMatchObject({
      idTipoDocumento: '1',
      numeroDocumento: '1020304050',
      primerNombre: 'Ana',
      nombreCompleto: 'Ana Pérez Gómez',
      idCiudad: '25875',
      direccion: 'Calle 10 # 5-20',
      idActividadEconomica: '64673',
      responsablesLegales: [
        {
          idTipoRepresentante: '1',
          numeroDocumento: '79123456',
          nombreCompleto: 'Luis Rojas',
          correo: 'luis@correo.com',
        },
      ],
      archivosAdjuntos: [
        { idTipoDocumentoAdjunto: 2, archivo: 'camara.pdf' },
        { idTipoDocumentoAdjunto: 1, archivo: 'rut.pdf' },
        { idTipoDocumentoAdjunto: 3, archivo: 'cedula-rl.pdf' },
      ],
    })
  })

  it('lo que el contrato no tiene se ve y se valida, pero no viaja', () => {
    const payload: Record<string, unknown> = inscripcion({}).payload

    for (const key of ['fechaInicioActividades', 'tieneEstablecimiento', 'departamento', 'dv']) {
      expect(payload).not.toHaveProperty(key)
    }
    expect(JSON.stringify(payload)).not.toContain('2026-01-15')
    expect(inscripcion({ fecha_inicio_actividades: '' }).validation.errors).toHaveProperty(
      'fecha_inicio_actividades',
    )
  })

  it('con NIT, el nombre completo es la razón social y los nombres no viajan', () => {
    const result: PipelineResult = inscripcion({
      tipo_documento: '2',
      numero_documento: '900123456',
      razon_social: 'Desarrollo Integral S.A.S.',
    })

    expect(result.validation.errors).toEqual({})
    expect(result.payload.nombreCompleto).toBe('Desarrollo Integral S.A.S.')
    expect(result.payload).not.toHaveProperty('primerNombre')
    expect(result.payload).not.toHaveProperty('razonSocial')
    expect(result.snapshot.root.visible.dv).toBe(true)
  })

  it('sin establecimiento no viajan; con "Sí" viaja cada fila y se exige', () => {
    expect(inscripcion({}).payload).not.toHaveProperty('establecimientosComercio')

    const fila: RuntimeValues = {
      nombre_establecimiento: 'Tienda Ana',
      matricula_mercantil: '0012456789-01',
      direccion_establecimiento: 'Carrera 3 # 4-5',
    }
    const con: PipelineResult = inscripcion({ tiene_establecimiento: 'SI' }, [fila])

    expect(con.validation.errors).toEqual({})
    expect(con.payload.establecimientosComercio).toEqual([
      {
        nombreEstablecimiento: 'Tienda Ana',
        matriculaMercantil: '0012456789-01',
        direccionEstablecimiento: 'Carrera 3 # 4-5',
      },
    ])
    expect(
      Object.keys(inscripcion({ tiene_establecimiento: 'SI' }, [{}]).validation.errors).length,
    ).toBeGreaterThan(0)
  })

  it('con contador se piden y viajan sus cuatro adjuntos', () => {
    expect(
      Object.keys(inscripcion({ cuenta_con_contador: 'SI' }).validation.errors).sort(),
    ).toEqual([
      'archivo_antecedentes',
      'archivo_carta_aceptacion',
      'archivo_doc_identidad_contador',
      'archivo_tarjeta_profesional',
    ])

    const result: PipelineResult = inscripcion({
      cuenta_con_contador: 'SI',
      archivo_doc_identidad_contador: pdf('cedula-contador.pdf'),
      archivo_tarjeta_profesional: pdf('tarjeta.pdf'),
      archivo_antecedentes: pdf('antecedentes.pdf'),
      archivo_carta_aceptacion: pdf('carta.pdf'),
    })

    expect(result.validation.errors).toEqual({})
    expect(
      (result.payload.archivosAdjuntos as { idTipoDocumentoAdjunto: number }[]).map(
        (adjunto) => adjunto.idTipoDocumentoAdjunto,
      ),
    ).toEqual([2, 1, 3, 4, 5, 6, 7])
  })
})
