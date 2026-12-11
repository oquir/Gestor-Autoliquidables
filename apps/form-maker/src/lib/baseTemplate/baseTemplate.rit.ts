import { v4 as uuidv4 } from 'uuid'
import {
  CATALOG_ACTIVIDADES,
  CATALOG_DEPARTAMENTOS,
  CATALOG_MUNICIPIOS,
  CATALOG_TIPOS_DOCUMENTO,
  CATALOG_TIPOS_REPRESENTANTE,
} from '../../constants/catalog'
import { GRID_BASE_COLUMNS } from '../../constants/grid'
import { RIT_RESPONSABLES_ARRAY_PATH } from '../../constants/payloadSchema'
import type { CanvasRow, FormStepTemplate, RepeatableGroup } from '../../types/formStructure'
import type { RichTextContent } from '../../types/richText'
import type { RitFormType } from '../../types/setup'
import {
  ADJUNTO_ANTECEDENTES,
  ADJUNTO_CAMARA,
  ADJUNTO_CARTA_ACEPTACION,
  ADJUNTO_DOC_IDENTIDAD_CONTADOR,
  ADJUNTO_DOC_IDENTIDAD_RL,
  ADJUNTO_RUT,
  ADJUNTO_TARJETA_PROFESIONAL,
  DOCUMENTO_MESSAGE,
  DOCUMENTO_PATTERN,
  DOCUMENTO_PLACEHOLDER,
  MATRICULA_MESSAGE,
  MATRICULA_PATTERN,
  NIT_MESSAGE,
  NIT_PATTERN,
  NOMBRE_MESSAGE,
  NOMBRE_PATTERN,
  OPCION_SI,
  OPCIONES_SI_NO,
  RIT_FILE_CONFIG,
  RIT_FINAL_NOTICE,
  RIT_LEGAL_NOTE,
  TIPO_DOCUMENTO_NIT,
} from './baseTemplate.constants'
import type { FieldSpec, TemplateCondition, TemplateValidationOverride } from './baseTemplate.types'
import { buildRow, resolveTemplateConditions } from './baseTemplate.utils'

// Los formularios de fabrica de los tres tramites del RIT, calcados del RIT que tenia
// FrontAutoliquidable. Lo que aquel recogia y no enviaba se conserva excluido (se ve y se valida, no
// viaja); lo que enviaba mal no se copia: el nombre completo con NIT, los ids de adjunto de la
// cancelacion y la cancelacion sin responsables. Ver "Formularios del RIT" en docs/Decisiones.md.

// La actualizacion pide lo mismo que la inscripcion: solo cambian algunos rotulos.
interface RitOptions {
  actualizado: boolean
}

const SOLO_PERSONA_NATURAL: TemplateCondition = {
  field: 'tipo_documento',
  operator: 'notEquals',
  value: TIPO_DOCUMENTO_NIT,
}

const SOLO_PERSONA_JURIDICA: TemplateCondition = {
  field: 'tipo_documento',
  operator: 'equals',
  value: TIPO_DOCUMENTO_NIT,
}

const CON_ESTABLECIMIENTO: TemplateCondition = {
  field: 'tiene_establecimiento',
  operator: 'equals',
  value: OPCION_SI,
}

const CON_CONTADOR: TemplateCondition = {
  field: 'cuenta_con_contador',
  operator: 'equals',
  value: OPCION_SI,
}

function nitOverride(tipoDocumentoField: string): TemplateValidationOverride {
  return {
    when: { field: tipoDocumentoField, operator: 'equals', value: TIPO_DOCUMENTO_NIT },
    validations: { pattern: NIT_PATTERN, message: NIT_MESSAGE },
  }
}

function rotulo(base: string, options: RitOptions, actualizado: string): string {
  return options.actualizado ? `${base} ${actualizado}` : base
}

function paragraphs(...texts: string[]): RichTextContent {
  return texts.map((text) => ({ type: 'paragraph' as const, children: [{ text }] }))
}

function richText(name: string, content: RichTextContent): CanvasRow {
  return buildRow([{ name, type: 'rich_text', label: '', colSpan: GRID_BASE_COLUMNS, content }])
}

// Une los nombres que haya, en orden, con un espacio. Lo comparten el contribuyente y cada
// responsable legal.
function nombreCompletoScript(nombres: string[]): string {
  const refs: string = nombres.map((name) => `{{${name}}}`).join(', ')

  return `return [${refs}].map((parte) => String(parte ?? '').trim()).filter(Boolean).join(' ');`
}

function attachmentSpec(
  name: string,
  label: string,
  attachment: number | null,
  extra: Partial<FieldSpec> = {},
): FieldSpec {
  return {
    name,
    type: 'file',
    label,
    colSpan: 8,
    attachment,
    required: true,
    fileConfig: RIT_FILE_CONFIG,
    ...extra,
  }
}

function inicioStep(requisitos: string[]): FormStepTemplate {
  return {
    title: 'Inicio',
    subtitle: 'Antes de empezar',
    rows: [
      richText(
        'requisitos',
        paragraphs('Tenga a la mano estos documentos:', ...requisitos.map((item) => `• ${item}`)),
      ),
      richText('nota_legal', paragraphs(RIT_LEGAL_NOTE)),
    ],
  }
}

function finalizarStep(): FormStepTemplate {
  return {
    title: 'Finalizar',
    subtitle: '',
    rows: [richText('aviso_final', paragraphs(RIT_FINAL_NOTICE))],
  }
}

// Tipo y numero de documento, nombres o razon social, y el nombre completo que viaja.
function contribuyenteRows(options: RitOptions): CanvasRow[] {
  return [
    buildRow([
      {
        name: 'tipo_documento',
        type: 'select',
        label: 'Tipo de documento',
        placeholder: 'Seleccione el tipo de documento',
        colSpan: 6,
        path: 'idTipoDocumento',
        required: true,
        dataSource: { catalog: CATALOG_TIPOS_DOCUMENTO },
      },
      {
        name: 'numero_documento',
        type: 'text',
        label: 'Número de documento',
        placeholder: DOCUMENTO_PLACEHOLDER,
        colSpan: 7,
        path: 'numeroDocumento',
        required: true,
        pattern: DOCUMENTO_PATTERN,
        message: DOCUMENTO_MESSAGE,
        validationOverrides: [nitOverride('tipo_documento')],
      },
      // El contrato del RIT no tiene digito de verificacion: se muestra con NIT y no viaja.
      {
        name: 'dv',
        type: 'calculated',
        label: 'DV',
        colSpan: 3,
        excluded: true,
        alwaysDisabled: true,
        forceDisabled: true,
        visibleWhen: SOLO_PERSONA_JURIDICA,
        // Como en el ICA: la base en 0 y el digito solo con NIT.
        script: 'return 0;',
        rules: [
          {
            label: 'Digito de verificacion del NIT',
            when: [SOLO_PERSONA_JURIDICA],
            script: 'return dvNit({{numero_documento}});',
          },
        ],
      },
    ]),
    buildRow([
      {
        name: 'primer_nombre',
        type: 'text',
        label: 'Primer nombre',
        placeholder: 'Ej: Juan',
        colSpan: 4,
        path: 'primerNombre',
        required: true,
        pattern: NOMBRE_PATTERN,
        message: NOMBRE_MESSAGE,
        visibleWhen: SOLO_PERSONA_NATURAL,
      },
      {
        name: 'segundo_nombre',
        type: 'text',
        label: 'Segundo nombre',
        placeholder: 'Opcional',
        colSpan: 4,
        path: 'segundoNombre',
        pattern: NOMBRE_PATTERN,
        message: NOMBRE_MESSAGE,
        visibleWhen: SOLO_PERSONA_NATURAL,
      },
      {
        name: 'primer_apellido',
        type: 'text',
        label: 'Primer apellido',
        placeholder: 'Ej: Pérez',
        colSpan: 4,
        path: 'primerApellido',
        required: true,
        pattern: NOMBRE_PATTERN,
        message: NOMBRE_MESSAGE,
        visibleWhen: SOLO_PERSONA_NATURAL,
      },
      {
        name: 'segundo_apellido',
        type: 'text',
        label: 'Segundo apellido',
        placeholder: 'Opcional',
        colSpan: 4,
        path: 'segundoApellido',
        pattern: NOMBRE_PATTERN,
        message: NOMBRE_MESSAGE,
        visibleWhen: SOLO_PERSONA_NATURAL,
      },
    ]),
    buildRow([
      {
        name: 'razon_social',
        type: 'text',
        label: rotulo('Razón social', options, 'actualizada'),
        placeholder: 'Nombre de la empresa como figura en el RUT',
        colSpan: GRID_BASE_COLUMNS,
        excluded: true,
        required: true,
        visibleWhen: SOLO_PERSONA_JURIDICA,
      },
    ]),
    // El front armaba NombreCompleto solo con los nombres: con NIT viajaba vacio. Aqui con NIT es
    // la razon social.
    buildRow([
      {
        name: 'nombre_completo',
        type: 'text',
        label: 'Nombre completo',
        colSpan: GRID_BASE_COLUMNS,
        path: 'nombreCompleto',
        alwaysDisabled: true,
        script: nombreCompletoScript([
          'primer_nombre',
          'segundo_nombre',
          'primer_apellido',
          'segundo_apellido',
        ]),
        rules: [
          {
            label: 'Con NIT, la razon social',
            when: [SOLO_PERSONA_JURIDICA],
            script: 'return {{razon_social}};',
          },
        ],
      },
    ]),
    buildRow([
      {
        name: 'correo',
        type: 'email',
        label: rotulo('Correo electrónico', options, 'actualizado'),
        placeholder: 'Ej: nombre@correo.com',
        colSpan: 8,
        path: 'correo',
        required: true,
      },
      {
        name: 'telefono',
        type: 'tel',
        label: rotulo('Teléfono', options, 'actualizado'),
        placeholder: 'Ej: 3001234567',
        colSpan: 8,
        path: 'telefono',
        required: true,
      },
    ]),
  ]
}

// Departamento (solo acota los municipios), municipio y direccion de notificacion.
function ubicacionRows(options: RitOptions): CanvasRow[] {
  return [
    buildRow([
      {
        name: 'departamento',
        type: 'select',
        label: 'Departamento',
        placeholder: 'Seleccione el departamento',
        colSpan: 8,
        excluded: true,
        required: true,
        dataSource: { catalog: CATALOG_DEPARTAMENTOS },
      },
      {
        name: 'municipio',
        type: 'select',
        label: 'Municipio',
        placeholder: 'Seleccione el municipio',
        colSpan: 8,
        path: 'idCiudad',
        required: true,
        enableWhen: { field: 'departamento', operator: 'isNotEmpty' },
        dataSource: { catalog: CATALOG_MUNICIPIOS, dependsOn: 'departamento' },
      },
    ]),
    buildRow([
      {
        name: 'direccion',
        type: 'text',
        label: rotulo('Dirección de notificación', options, 'actualizada'),
        placeholder: 'Ej: Calle 45 # 27-15',
        colSpan: GRID_BASE_COLUMNS,
        path: 'direccion',
        required: true,
      },
    ]),
  ]
}

function documentosStep(options: RitOptions): FormStepTemplate {
  return {
    title: 'Documentos',
    subtitle: 'Adjuntos',
    rows: [
      ...ubicacionRows(options),
      buildRow([
        attachmentSpec(
          'archivo_camara',
          rotulo('Cámara de comercio o documento equivalente', options, 'actualizado'),
          ADJUNTO_CAMARA,
        ),
        attachmentSpec('archivo_rut', rotulo('RUT', options, 'actualizado'), ADJUNTO_RUT),
      ]),
    ],
  }
}

// Los grupos no tienen visibleWhen: la pregunta Si/No esconde cada campo de la fila, que ve los
// campos raiz.
function establecimientoStep(options: RitOptions): FormStepTemplate {
  const group: RepeatableGroup = {
    id: uuidv4(),
    name: 'establecimientos',
    title: 'Establecimientos de comercio',
    min: 0,
    max: 10,
    arrayPath: 'establecimientosComercio',
  }

  return {
    title: 'Datos',
    subtitle: 'Establecimiento',
    groups: [group],
    rows: [
      buildRow([
        {
          name: 'actividad_principal',
          type: 'search_select',
          label: rotulo('Actividad principal', options, 'actualizada'),
          placeholder: 'Busque por código o nombre de la actividad',
          colSpan: GRID_BASE_COLUMNS,
          path: 'idActividadEconomica',
          required: true,
          dataSource: { catalog: CATALOG_ACTIVIDADES },
        },
      ]),
      buildRow([
        {
          name: 'tiene_establecimiento',
          type: 'select',
          label: options.actualizado
            ? '¿Actualizar información del establecimiento de comercio?'
            : '¿Tiene establecimiento de comercio?',
          placeholder: 'Seleccione una opción',
          colSpan: 8,
          excluded: true,
          required: true,
          options: OPCIONES_SI_NO,
        },
        // El contrato no tiene la fecha: el front la pedia y no la enviaba. Se conserva para que el
        // municipio decida.
        {
          name: 'fecha_inicio_actividades',
          type: 'date',
          label: 'Fecha de inicio de actividades',
          colSpan: 8,
          excluded: true,
          required: true,
        },
      ]),
      buildRow(
        [
          {
            name: 'nombre_establecimiento',
            type: 'text',
            label: 'Nombre del establecimiento',
            placeholder: 'Ej: Supermercado El Desarrollo',
            colSpan: 8,
            path: 'establecimientosComercio[].nombreEstablecimiento',
            required: true,
            visibleWhen: CON_ESTABLECIMIENTO,
          },
          {
            name: 'matricula_mercantil',
            type: 'text',
            label: 'Matrícula mercantil',
            placeholder: 'Ej: 0012456789-01',
            colSpan: 8,
            path: 'establecimientosComercio[].matriculaMercantil',
            required: true,
            pattern: MATRICULA_PATTERN,
            message: MATRICULA_MESSAGE,
            visibleWhen: CON_ESTABLECIMIENTO,
          },
        ],
        group.id,
      ),
      buildRow(
        [
          {
            name: 'direccion_establecimiento',
            type: 'text',
            label: 'Dirección del establecimiento',
            placeholder: 'Ej: Avenida 65 # 78-15',
            colSpan: GRID_BASE_COLUMNS,
            path: 'establecimientosComercio[].direccionEstablecimiento',
            required: true,
            visibleWhen: CON_ESTABLECIMIENTO,
          },
        ],
        group.id,
      ),
    ],
  }
}

// El grupo de responsables legales: el backend rechaza una solicitud sin al menos uno.
function responsablesGroupRows(options: RitOptions): {
  group: RepeatableGroup
  rows: CanvasRow[]
} {
  const group: RepeatableGroup = {
    id: uuidv4(),
    name: 'responsables',
    title: 'Responsables legales',
    min: 1,
    max: 2,
    arrayPath: RIT_RESPONSABLES_ARRAY_PATH,
  }
  const path = (leaf: string): string => `${RIT_RESPONSABLES_ARRAY_PATH}[].${leaf}`

  const rows: CanvasRow[] = [
    buildRow(
      [
        {
          name: 'tipo_representante',
          type: 'select',
          label: 'Tipo de representante',
          placeholder: 'Seleccione el tipo',
          colSpan: GRID_BASE_COLUMNS,
          path: path('idTipoRepresentante'),
          required: true,
          dataSource: { catalog: CATALOG_TIPOS_REPRESENTANTE },
        },
      ],
      group.id,
    ),
    buildRow(
      [
        {
          name: 'tipo_documento_rl',
          type: 'select',
          label: 'Tipo de documento',
          placeholder: 'Seleccione el tipo de documento',
          colSpan: 8,
          path: path('idTipoDocumento'),
          required: true,
          dataSource: { catalog: CATALOG_TIPOS_DOCUMENTO },
        },
        {
          name: 'numero_documento_rl',
          type: 'text',
          label: 'Número de documento',
          placeholder: DOCUMENTO_PLACEHOLDER,
          colSpan: 8,
          path: path('numeroDocumento'),
          required: true,
          pattern: DOCUMENTO_PATTERN,
          message: DOCUMENTO_MESSAGE,
          validationOverrides: [nitOverride('tipo_documento_rl')],
        },
      ],
      group.id,
    ),
    buildRow(
      [
        {
          name: 'primer_nombre_rl',
          type: 'text',
          label: 'Primer nombre',
          placeholder: 'Ej: Juan',
          colSpan: 4,
          path: path('primerNombre'),
          required: true,
          pattern: NOMBRE_PATTERN,
          message: NOMBRE_MESSAGE,
        },
        {
          name: 'segundo_nombre_rl',
          type: 'text',
          label: 'Segundo nombre',
          placeholder: 'Opcional',
          colSpan: 4,
          path: path('segundoNombre'),
          pattern: NOMBRE_PATTERN,
          message: NOMBRE_MESSAGE,
        },
        {
          name: 'primer_apellido_rl',
          type: 'text',
          label: 'Primer apellido',
          placeholder: 'Ej: Pérez',
          colSpan: 4,
          path: path('primerApellido'),
          required: true,
          pattern: NOMBRE_PATTERN,
          message: NOMBRE_MESSAGE,
        },
        {
          name: 'segundo_apellido_rl',
          type: 'text',
          label: 'Segundo apellido',
          placeholder: 'Opcional',
          colSpan: 4,
          path: path('segundoApellido'),
          pattern: NOMBRE_PATTERN,
          message: NOMBRE_MESSAGE,
        },
      ],
      group.id,
    ),
    buildRow(
      [
        {
          name: 'nombre_completo_rl',
          type: 'text',
          label: 'Nombre completo',
          colSpan: GRID_BASE_COLUMNS,
          path: path('nombreCompleto'),
          alwaysDisabled: true,
          script: nombreCompletoScript([
            'primer_nombre_rl',
            'segundo_nombre_rl',
            'primer_apellido_rl',
            'segundo_apellido_rl',
          ]),
        },
      ],
      group.id,
    ),
    buildRow(
      [
        {
          name: 'correo_rl',
          type: 'email',
          label: rotulo('Correo electrónico', options, 'actualizado'),
          placeholder: 'Ej: nombre@correo.com',
          colSpan: 8,
          path: path('correo'),
          required: true,
        },
        {
          name: 'telefono_rl',
          type: 'tel',
          label: rotulo('Teléfono', options, 'actualizado'),
          placeholder: 'Ej: 3001234567',
          colSpan: 8,
          path: path('telefono'),
          required: true,
        },
      ],
      group.id,
    ),
  ]

  return { group, rows }
}

// Los adjuntos no pueden ir dentro de un grupo: los del responsable y el contador quedan en la raiz
// del paso, y los del contador se piden solo si dice que tiene.
function responsablesStep(options: RitOptions): FormStepTemplate {
  const { group, rows } = responsablesGroupRows(options)

  return {
    title: 'Responsable',
    subtitle: 'Legal/Contador',
    groups: [group],
    rows: [
      ...rows,
      buildRow([
        attachmentSpec(
          'archivo_doc_identidad_rl',
          'Documento de identidad del representante legal',
          ADJUNTO_DOC_IDENTIDAD_RL,
          { colSpan: GRID_BASE_COLUMNS },
        ),
      ]),
      buildRow([
        {
          name: 'cuenta_con_contador',
          type: 'select',
          label: '¿Cuenta con contador o revisor fiscal?',
          placeholder: 'Seleccione una opción',
          colSpan: GRID_BASE_COLUMNS,
          excluded: true,
          required: true,
          options: OPCIONES_SI_NO,
        },
      ]),
      buildRow([
        attachmentSpec(
          'archivo_doc_identidad_contador',
          'Documento de identidad del contador o revisor',
          ADJUNTO_DOC_IDENTIDAD_CONTADOR,
          { visibleWhen: CON_CONTADOR },
        ),
        attachmentSpec(
          'archivo_tarjeta_profesional',
          'Tarjeta profesional',
          ADJUNTO_TARJETA_PROFESIONAL,
          { visibleWhen: CON_CONTADOR },
        ),
      ]),
      buildRow([
        attachmentSpec(
          'archivo_antecedentes',
          'Certificado de antecedentes de la Junta Central de Contadores',
          ADJUNTO_ANTECEDENTES,
          { visibleWhen: CON_CONTADOR },
        ),
        attachmentSpec(
          'archivo_carta_aceptacion',
          'Carta de aceptación',
          ADJUNTO_CARTA_ACEPTACION,
          { visibleWhen: CON_CONTADOR },
        ),
      ]),
    ],
  }
}

function inscripcionTemplate(options: RitOptions): FormStepTemplate[] {
  return [
    inicioStep([
      'Documento de identidad o NIT.',
      'RUT y Cámara de comercio (o documento equivalente).',
      'Documento de identidad del representante legal.',
      'Si tiene contador o revisor fiscal: su documento, tarjeta profesional, certificado de antecedentes y carta de aceptación.',
    ]),
    { title: 'Datos', subtitle: 'Contribuyente', rows: contribuyenteRows(options) },
    documentosStep(options),
    establecimientoStep(options),
    responsablesStep(options),
    finalizarStep(),
  ]
}

// Los cuatro adjuntos sin id: el front los numeraba por orden alfabetico, que choca con la
// inscripcion (RUT 1, Camara 2). La revision bloquea hasta que alguien escriba los de la API.
function cancelacionTemplate(): FormStepTemplate[] {
  const options: RitOptions = { actualizado: false }
  const { group, rows } = responsablesGroupRows(options)

  return [
    inicioStep([
      'Solicitud de cancelación firmada.',
      'Cámara de comercio o acta de disolución.',
      'RUT.',
      'Declaraciones de ICA de los últimos 5 años.',
    ]),
    {
      title: 'Datos',
      subtitle: 'Contribuyente',
      rows: [
        ...contribuyenteRows(options),
        ...ubicacionRows(options),
        buildRow([
          attachmentSpec('archivo_solicitud', 'Solicitud de cancelación', null),
          attachmentSpec('archivo_camara', 'Cámara de comercio o acta de disolución', null),
        ]),
        buildRow([
          attachmentSpec('archivo_rut', 'RUT', null),
          attachmentSpec('archivo_declaraciones', 'Declaraciones de ICA (últimos 5 años)', null),
        ]),
      ],
    },
    { title: 'Responsable', subtitle: 'Legal', groups: [group], rows },
    finalizarStep(),
  ]
}

export function getRitFormTemplate(formType: RitFormType): FormStepTemplate[] {
  const steps: FormStepTemplate[] =
    formType === 'rit_cancelacion'
      ? cancelacionTemplate()
      : inscripcionTemplate({ actualizado: formType === 'rit_actualizacion' })

  return resolveTemplateConditions(steps)
}
