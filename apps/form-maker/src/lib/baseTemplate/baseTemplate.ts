import { v4 as uuidv4 } from 'uuid'
import {
  CATALOG_ACTIVIDADES,
  CATALOG_ANIOS_GRAVABLES,
  CATALOG_CLASIFICACIONES_CONTRIBUYENTE,
  CATALOG_DEPARTAMENTOS,
  CATALOG_MUNICIPIOS,
  CATALOG_PERIODOS_ANUALES,
  CATALOG_TIPOS_DECLARACION,
  CATALOG_TIPOS_DOCUMENTO,
  CATALOG_TIPOS_PERSONA,
  CATALOG_TIPOS_REPRESENTANTE,
  CATALOG_TIPOS_SANCION,
} from '../../constants/catalog'
import { GRID_BASE_COLUMNS } from '../../constants/grid'
import type {
  FormStepTemplate,
  IntroStepTemplate,
  RepeatableGroup,
} from '../../types/formStructure'
import {
  CALCULATED_WITHOUT_NEGATIVE,
  DECIMALS_BY_FIELD,
  DOCUMENTO_MESSAGE,
  DOCUMENTO_PATTERN,
  DOCUMENTO_PLACEHOLDER,
  FIELDS_WITHOUT_ROUNDING,
  INGRESOS_ACTIVIDADES_MESSAGE,
  INGRESOS_ACTIVIDADES_SCRIPT,
  INTERES_MORA_SCRIPT,
  LABEL_CUSTOM_CSS,
  MONEY_PREFIX,
  NIT_MESSAGE,
  NIT_PATTERN,
  NUMBER_MAX_LENGTH,
  NUMBER_PLACEHOLDER,
  ROTULO_COLUMNS,
  SALDO_NETO,
  SANCION_EXTEMPORANEIDAD_SCRIPT,
  SUFFIX_BY_FIELD,
  TEMPLATE_DECIMALS,
  TIPO_DOCUMENTO_NIT,
  TIPO_SANCION_OTRA,
} from './baseTemplate.constants'
import type { TemplateCondition, TemplateValidationOverride } from './baseTemplate.types'
import {
  applyLabelStyles,
  applyNumericDefaults,
  buildRow,
  resolveTemplateConditions,
} from './baseTemplate.utils'

// Los ocho pasos de Industria y Comercio como filas de FieldSpec (unica plantilla: los demas tipos
// arrancan vacios). Los calculados llevan script y alwaysDisabled.

// Un NIT identifica a una persona juridica: no tiene nombres ni apellidos que capturar.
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

// Los datos del responsable legal se llenan despues de elegir el tipo de representante.
const CON_TIPO_REPRESENTANTE: TemplateCondition = {
  field: 'tipo_representante',
  operator: 'isNotEmpty',
}

// El maximo baja de 10 a 9 digitos con NIT. Cada bloque observa su propio tipo de documento.
function nitOverride(tipoDocumentoField: string): TemplateValidationOverride {
  return {
    when: { field: tipoDocumentoField, operator: 'equals', value: TIPO_DOCUMENTO_NIT },
    validations: { pattern: NIT_PATTERN, message: NIT_MESSAGE },
  }
}

export function getIndustriaComercioIntroTemplate(): IntroStepTemplate[] {
  return [
    {
      title: 'Seleccione año gravable y período',
      subtitle: 'Complete los datos iniciales para continuar con la declaración.',
      rows: [
        buildRow([
          {
            name: 'periodo_anio',
            type: 'select',
            label: 'Año gravable',
            placeholder: 'Seleccione el año gravable',
            colSpan: GRID_BASE_COLUMNS,
            path: 'periodoAnio',
            required: true,
            dataSource: { catalog: CATALOG_ANIOS_GRAVABLES },
          },
        ]),
        buildRow([
          {
            name: 'id_periodo_anual',
            type: 'toggle_group',
            label: 'Periodos',
            colSpan: GRID_BASE_COLUMNS,
            path: 'idPeriodoAnual',
            required: true,
            dataSource: { catalog: CATALOG_PERIODOS_ANUALES },
          },
        ]),
      ],
    },
    {
      title: 'Seleccione tipo de declaración',
      subtitle: 'Elija el tipo de declaración que corresponde al flujo actual.',
      rows: [
        buildRow([
          {
            name: 'id_tipo_declaracion',
            type: 'select',
            label: 'Tipo de declaración',
            placeholder: 'Seleccione el tipo de declaración',
            colSpan: GRID_BASE_COLUMNS,
            path: 'idTipoDeclaracion',
            required: true,
            dataSource: { catalog: CATALOG_TIPOS_DECLARACION },
          },
        ]),
      ],
    },
  ]
}

function buildActividadesStep(): FormStepTemplate {
  const group: RepeatableGroup = {
    id: uuidv4(),
    name: 'actividades',
    title: 'Otras Actividades',
    min: 1,
    max: 15,
    arrayPath: 'actividades',
    // Encendida de fabrica: apagarla es una decision visible; olvidar encenderla dejaria pasar
    // evasion.
    checks: [
      {
        id: uuidv4(),
        label: 'Ingresos de actividades contra el renglón 16',
        enabled: true,
        script: INGRESOS_ACTIVIDADES_SCRIPT,
        message: INGRESOS_ACTIVIDADES_MESSAGE,
      },
    ],
  }

  return {
    title: 'Actividades gravadas',
    groups: [group],
    rows: [
      buildRow(
        [
          {
            name: 'actividad',
            type: 'search_select',
            label: 'Actividad',
            placeholder: 'Busque por código o nombre de la actividad',
            colSpan: 10,
            path: 'actividades[].idActividad',
            required: true,
            // Codigo y tarifa salen de la actividad elegida (alwaysDisabled), aca y en el
            // consumidor.
            dataSource: {
              catalog: CATALOG_ACTIVIDADES,
              fills: [
                { column: 'code', field: 'codigo_actividad' },
                { column: 'tarifa', field: 'tarifa_x_mil' },
              ],
            },
          },
          {
            name: 'codigo_actividad',
            type: 'text',
            label: 'Código',
            colSpan: 6,
            excluded: true,
            alwaysDisabled: true,
          },
        ],
        group.id,
      ),
      buildRow(
        [
          {
            name: 'ingresos_gravados',
            type: 'number',
            label: 'Ingresos gravados',
            colSpan: 6,
            path: 'actividades[].ingresoGravado',
            required: true,
            min: 0,
          },
          {
            name: 'tarifa_x_mil',
            type: 'number',
            // La unidad la pone el sufijo X1000 (SUFFIX_BY_FIELD); repetida aca se leeria dos veces.
            label: 'Tarifa',
            colSpan: 5,
            path: 'actividades[].tarifaXMil',
            alwaysDisabled: true,
          },
          {
            name: 'impuesto_actividad',
            type: 'calculated',
            label: 'Impuesto',
            colSpan: 5,
            path: 'actividades[].valorImpuestoActividad',
            alwaysDisabled: true,
            script: 'return round({{ingresos_gravados}} * {{tarifa_x_mil}} / 1000);',
          },
        ],
        group.id,
      ),
    ],
  }
}

export function getIndustriaComercioFormTemplate(): FormStepTemplate[] {
  const steps: FormStepTemplate[] = applyNumericDefaults(
    resolveTemplateConditions([
      {
        title: 'Datos',
        subtitle: 'Contribuyente',
        rows: [
          // tipos_persona es ListaTipoPersonaNoConvencional (consorcio, union temporal, patrimonio
          // autonomo): va arriba y no es obligatorio.
          buildRow([
            {
              name: 'tipo_persona_no_convencional',
              type: 'toggle_group',
              label: 'Si no es persona natural ni persona jurídica marque',
              colSpan: GRID_BASE_COLUMNS,
              path: 'contribuyente.idTipoPersona',
              dataSource: { catalog: CATALOG_TIPOS_PERSONA },
            },
          ]),
          buildRow([
            {
              name: 'tipo_documento',
              type: 'select',
              label: 'Tipo de documento',
              placeholder: 'Seleccione el tipo de documento',
              colSpan: 6,
              path: 'contribuyente.idTipoDocumento',
              required: true,
              dataSource: { catalog: CATALOG_TIPOS_DOCUMENTO },
            },
            {
              name: 'numero_documento',
              type: 'text',
              label: 'Número de documento',
              placeholder: DOCUMENTO_PLACEHOLDER,
              colSpan: 7,
              path: 'contribuyente.numeroDocumento',
              required: true,
              pattern: DOCUMENTO_PATTERN,
              message: DOCUMENTO_MESSAGE,
              validationOverrides: [nitOverride('tipo_documento')],
            },
            {
              name: 'dv',
              type: 'calculated',
              label: 'DV',
              colSpan: 3,
              path: 'contribuyente.digitoVerificacion',
              required: true,
              alwaysDisabled: true,
              forceDisabled: true,
              // La base en 0 evita que un DV calculado quede pegado al cambiar de tipo de documento.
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
              path: 'contribuyente.primerNombre',
              required: true,
              visibleWhen: SOLO_PERSONA_NATURAL,
            },
            {
              name: 'segundo_nombre',
              type: 'text',
              label: 'Segundo nombre',
              placeholder: 'Opcional',
              colSpan: 4,
              path: 'contribuyente.segundoNombre',
              visibleWhen: SOLO_PERSONA_NATURAL,
            },
            {
              name: 'primer_apellido',
              type: 'text',
              label: 'Primer apellido',
              placeholder: 'Ej: Pérez',
              colSpan: 4,
              path: 'contribuyente.primerApellido',
              required: true,
              visibleWhen: SOLO_PERSONA_NATURAL,
            },
            {
              name: 'segundo_apellido',
              type: 'text',
              label: 'Segundo apellido',
              placeholder: 'Opcional',
              colSpan: 4,
              path: 'contribuyente.segundoApellido',
              visibleWhen: SOLO_PERSONA_NATURAL,
            },
          ]),
          buildRow([
            {
              name: 'nombre_completo',
              type: 'text',
              label: 'Razón social',
              placeholder: 'Nombre de la empresa como figura en el RUT',
              colSpan: GRID_BASE_COLUMNS,
              path: 'contribuyente.nombreCompleto',
              required: true,
              visibleWhen: SOLO_PERSONA_JURIDICA,
            },
          ]),
          buildRow([
            {
              name: 'direccion',
              type: 'text',
              label: 'Dirección',
              placeholder: 'Ej: Calle 10 # 5-20',
              colSpan: 6,
              path: 'contribuyente.direccion',
              required: true,
            },
            {
              name: 'departamento',
              type: 'select',
              label: 'Departamento',
              placeholder: 'Seleccione el departamento',
              colSpan: 5,
              // No viaja en el payload: solo acota el catalogo de municipios.
              excluded: true,
              required: true,
              dataSource: { catalog: CATALOG_DEPARTAMENTOS },
            },
            {
              name: 'municipio',
              type: 'select',
              label: 'Municipio',
              placeholder: 'Seleccione el municipio',
              colSpan: 5,
              path: 'contribuyente.idCiudad',
              required: true,
              // El catalogo de municipios se consulta por departamento: sin el no hay nada que elegir.
              enableWhen: { field: 'departamento', operator: 'isNotEmpty' },
              dataSource: { catalog: CATALOG_MUNICIPIOS, dependsOn: 'departamento' },
            },
          ]),
          buildRow([
            // Sin patron propio: el tipo trae el de fabrica. Ver lib/fieldContact.
            {
              name: 'telefono_celular',
              type: 'tel',
              label: 'Teléfono celular',
              placeholder: 'Ej: 3001234567',
              colSpan: 8,
              path: 'contribuyente.telefono',
              required: true,
            },
            {
              name: 'correo_electronico',
              type: 'email',
              label: 'Correo electrónico',
              placeholder: 'Ej: nombre@correo.com',
              colSpan: 8,
              path: 'contribuyente.correo',
              required: true,
            },
          ]),
          buildRow([
            {
              name: 'numero_establecimientos',
              type: 'number',
              label: 'Número de establecimientos',
              placeholder: 'Ej: 1',
              colSpan: 8,
              path: 'contribuyente.numeroEstablecimiento',
              required: true,
              min: 0,
            },
            {
              name: 'clasificacion_contribuyente',
              type: 'select',
              label: 'Clasificación contribuyente',
              placeholder: 'Seleccione la clasificación',
              colSpan: 8,
              path: 'contribuyente.idClasificacionMunicipio',
              required: true,
              dataSource: { catalog: CATALOG_CLASIFICACIONES_CONTRIBUYENTE },
            },
          ]),
        ],
      },
      {
        title: 'Base gravable',
        rows: [
          buildRow([
            {
              name: 'total_ingresos_nacionales_rotulo',
              type: 'label',
              label: '8. Total Ingresos Ordinarios y Extraordinarios del Periodo en Todo el País',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'total_ingresos_nacionales',
            },
            {
              name: 'total_ingresos_nacionales',
              type: 'number',
              label: '8. Total Ingresos Ordinarios y Extraordinarios del Periodo en Todo el País',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'baseGravable.totalIngresosNacionales',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'ingresos_fuera_municipio_rotulo',
              type: 'label',
              label: '9. menos: Ingresos Fuera de Este Municipio o Distrito',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'ingresos_fuera_municipio',
            },
            {
              name: 'ingresos_fuera_municipio',
              type: 'number',
              label: '9. menos: Ingresos Fuera de Este Municipio o Distrito',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'baseGravable.ingresosFueraMunicipio',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'total_ingresos_ordinarios_rotulo',
              type: 'label',
              label:
                '10. Total Ingresos Ordinarios y Extraordinarios en Este Municipio (Renglón 8-9)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'total_ingresos_ordinarios',
            },
            {
              name: 'total_ingresos_ordinarios',
              type: 'calculated',
              label:
                '10. Total Ingresos Ordinarios y Extraordinarios en Este Municipio (Renglón 8-9)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'baseGravable.totalIngresosOrdinarios',
              alwaysDisabled: true,
              script: 'return {{total_ingresos_nacionales}} - {{ingresos_fuera_municipio}};',
            },
          ]),
          buildRow([
            {
              name: 'ingresos_devoluciones_descuentos_rotulo',
              type: 'label',
              label: '11. menos: Ingresos Por Devolución, Rebajas, Descuentos',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'ingresos_devoluciones_descuentos',
            },
            {
              name: 'ingresos_devoluciones_descuentos',
              type: 'number',
              label: '11. menos: Ingresos Por Devolución, Rebajas, Descuentos',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'baseGravable.ingresosDevolucionesDescuentos',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'ingresos_exportaciones_rotulo',
              type: 'label',
              label: '12. menos: Ingresos Por Exportaciones',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'ingresos_exportaciones',
            },
            {
              name: 'ingresos_exportaciones',
              type: 'number',
              label: '12. menos: Ingresos Por Exportaciones',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'baseGravable.ingresosExportaciones',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'ingresos_venta_activos_rotulo',
              type: 'label',
              label: '13. menos: Ingresos Por Venta de Activos Fijos',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'ingresos_venta_activos',
            },
            {
              name: 'ingresos_venta_activos',
              type: 'number',
              label: '13. menos: Ingresos Por Venta de Activos Fijos',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'baseGravable.ingresosVentaActivos',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'ingresos_excluidos_no_gravados_rotulo',
              type: 'label',
              label:
                '14. menos: Ingresos Por Actividades Excluidas o No Sujetas y Otros Ingresos No Gravados',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'ingresos_excluidos_no_gravados',
            },
            {
              name: 'ingresos_excluidos_no_gravados',
              type: 'number',
              label:
                '14. menos: Ingresos Por Actividades Excluidas o No Sujetas y Otros Ingresos No Gravados',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'baseGravable.ingresosExcluidosNoGravados',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'ingresos_exentos_municipio_rotulo',
              type: 'label',
              label:
                '15. menos: Ingresos Por Otras Actividades Exentas en Este Municipio o Distrito (Por Acuerdo)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'ingresos_exentos_municipio',
            },
            {
              name: 'ingresos_exentos_municipio',
              type: 'number',
              label:
                '15. menos: Ingresos Por Otras Actividades Exentas en Este Municipio o Distrito (Por Acuerdo)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'baseGravable.ingresosExentosMunicipio',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'total_ingresos_gravables_rotulo',
              type: 'label',
              label: '16. TOTAL INGRESOS GRAVABLES (Renglón 10 Menos 11, 12, 13, 14 y 15)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'total_ingresos_gravables',
            },
            {
              name: 'total_ingresos_gravables',
              type: 'calculated',
              label: '16. TOTAL INGRESOS GRAVABLES (Renglón 10 Menos 11, 12, 13, 14 y 15)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'baseGravable.totalIngresosGravables',
              alwaysDisabled: true,
              script:
                'return {{total_ingresos_ordinarios}} - {{ingresos_devoluciones_descuentos}} - {{ingresos_exportaciones}} - {{ingresos_venta_activos}} - {{ingresos_excluidos_no_gravados}} - {{ingresos_exentos_municipio}};',
            },
          ]),
        ],
      },
      buildActividadesStep(),
      {
        title: 'Impuesto a cargo',
        rows: [
          buildRow([
            {
              name: 'total_impuesto_rotulo',
              type: 'label',
              label: '17. Total Impuesto',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'total_impuesto',
            },
            {
              name: 'total_impuesto',
              type: 'calculated',
              label: '17. Total Impuesto',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              excluded: true,
              alwaysDisabled: true,
              script: 'return sum({{impuesto_actividad}});',
            },
          ]),
          buildRow([
            {
              name: 'generacion_energia_kw_rotulo',
              type: 'label',
              label: '18. Generación de Energía / Capacidad Instalada',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'generacion_energia_kw',
            },
            {
              name: 'generacion_energia_kw',
              type: 'number',
              label: '18. Generación de Energía / Capacidad Instalada',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'generacionEnergiaKw',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'impuesto_ley_56_rotulo',
              type: 'label',
              label: '19. Impuesto Ley 56 1981',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'impuesto_ley_56',
            },
            {
              name: 'impuesto_ley_56',
              type: 'number',
              label: '19. Impuesto Ley 56 1981',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'impuestoLey56',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'total_impuesto_industria_comercio_rotulo',
              type: 'label',
              label: '20. Total Impuesto de Industria y Comercio (Renglón 17 + 19)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'total_impuesto_industria_comercio',
            },
            {
              name: 'total_impuesto_industria_comercio',
              type: 'calculated',
              label: '20. Total Impuesto de Industria y Comercio (Renglón 17 + 19)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              excluded: true,
              alwaysDisabled: true,
              script: 'return {{total_impuesto}} + {{impuesto_ley_56}};',
            },
          ]),
          buildRow([
            {
              name: 'impuesto_avisos_tableros_rotulo',
              type: 'label',
              label: '21. Impuesto de Avisos y Tableros (15% Renglón 20)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'impuesto_avisos_tableros',
            },
            {
              name: 'impuesto_avisos_tableros',
              type: 'calculated',
              label: '21. Impuesto de Avisos y Tableros (15% Renglón 20)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'impuestoACargo.impuestoAvisosTableros',
              alwaysDisabled: true,
              script: 'return {{total_impuesto_industria_comercio}} * 0.15;',
            },
          ]),
          buildRow([
            {
              name: 'pago_unidades_sector_financiero_rotulo',
              type: 'label',
              label: '22. Pago Por Unidades Comerciales Adicionales del Sector Financiero',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'pago_unidades_sector_financiero',
            },
            {
              name: 'pago_unidades_sector_financiero',
              type: 'number',
              label: '22. Pago Por Unidades Comerciales Adicionales del Sector Financiero',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'impuestoACargo.pagoUnidadesSectorFinanciero',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'sobretasa_bomberil_rotulo',
              type: 'label',
              label:
                '23. Sobretasa Bomberil (Ley 1575 de 2012) (Si la hay, Liquídela Según el Acuerdo Municipal o Distrital)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'sobretasa_bomberil',
            },
            {
              name: 'sobretasa_bomberil',
              type: 'calculated',
              label:
                '23. Sobretasa Bomberil (Ley 1575 de 2012) (Si la hay, Liquídela Según el Acuerdo Municipal o Distrital)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'impuestoACargo.sobretasaBomberil',
              alwaysDisabled: true,
              // 3% por defecto; el porcentaje real lo fija el acuerdo de cada municipio.
              script: 'return {{total_impuesto_industria_comercio}} * 0.03;',
            },
          ]),
          buildRow([
            {
              name: 'sobretasa_seguridad_rotulo',
              type: 'label',
              label:
                '24. Sobretasa de Seguridad (Ley 1421 de 2011) (Si la hay, Liquídela Según el Acuerdo Municipal o Distrital)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'sobretasa_seguridad',
            },
            {
              name: 'sobretasa_seguridad',
              type: 'number',
              label:
                '24. Sobretasa de Seguridad (Ley 1421 de 2011) (Si la hay, Liquídela Según el Acuerdo Municipal o Distrital)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'impuestoACargo.sobretasaSeguridad',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'total_impuesto_a_cargo_rotulo',
              type: 'label',
              label: '25. Total Impuesto a Cargo (Renglón 20 + 21 + 22 + 23 + 24)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'total_impuesto_a_cargo',
            },
            {
              name: 'total_impuesto_a_cargo',
              type: 'calculated',
              label: '25. Total Impuesto a Cargo (Renglón 20 + 21 + 22 + 23 + 24)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'impuestoACargo.totalImpuestoACargo',
              alwaysDisabled: true,
              script:
                'return {{total_impuesto_industria_comercio}} + {{impuesto_avisos_tableros}} + {{pago_unidades_sector_financiero}} + {{sobretasa_bomberil}} + {{sobretasa_seguridad}};',
            },
          ]),
        ],
      },
      {
        title: 'Deducciones, sanciones y anticipos',
        rows: [
          buildRow([
            {
              name: 'valor_exencion_exoneracion_impuesto_rotulo',
              type: 'label',
              label:
                '26. Menos: Valor de Exención o Exoneración Sobre el Impuesto y No Sobre los Ingresos',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'valor_exencion_exoneracion_impuesto',
            },
            {
              name: 'valor_exencion_exoneracion_impuesto',
              type: 'number',
              label:
                '26. Menos: Valor de Exención o Exoneración Sobre el Impuesto y No Sobre los Ingresos',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'ajusteDeclaracion.valorExencionExoneracionImpuesto',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'retenciones_a_favor_rotulo',
              type: 'label',
              label:
                '27. Menos: Retenciones que le practicaron a favor de este municipio o distrito en este periodo',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'retenciones_a_favor',
            },
            {
              name: 'retenciones_a_favor',
              type: 'number',
              label:
                '27. Menos: Retenciones que le practicaron a favor de este municipio o distrito en este periodo',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'ajusteDeclaracion.retencionesAFavor',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'autorretenciones_a_favor_rotulo',
              type: 'label',
              label:
                '28. Menos: Autorretenciones practicadas a favor de este municipio o distrito en este periodo',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'autorretenciones_a_favor',
            },
            {
              name: 'autorretenciones_a_favor',
              type: 'number',
              label:
                '28. Menos: Autorretenciones practicadas a favor de este municipio o distrito en este periodo',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'ajusteDeclaracion.autoretencionesAFavor',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'anticipo_liquidado_anio_anterior_rotulo',
              type: 'label',
              label: '29. Menos: Anticipo Liquidado en el Año Anterior',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'anticipo_liquidado_anio_anterior',
            },
            {
              name: 'anticipo_liquidado_anio_anterior',
              type: 'number',
              label: '29. Menos: Anticipo Liquidado en el Año Anterior',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'ajusteDeclaracion.anticipoLiquidadoAnioAnterior',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'anticipo_anio_siguiente_rotulo',
              type: 'label',
              label:
                '30. Anticipo del Año Siguiente (Si Existe, Liquide Porcentaje Según Acuerdo Municipal o Distrital)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'anticipo_anio_siguiente',
            },
            {
              name: 'anticipo_anio_siguiente',
              type: 'number',
              label:
                '30. Anticipo del Año Siguiente (Si Existe, Liquide Porcentaje Según Acuerdo Municipal o Distrital)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'ajusteDeclaracion.anticipoAnioSiguiente',
              required: true,
              min: 0,
            },
          ]),
          // Renglon 31: rotulo, tipo y valor en una linea. Radio en linea: cuatro opciones cortas
          // se ven de una. 4/6/6 sobre 16: buildRow la reduce a una fila de 8 columnas (2/3/3).
          buildRow([
            {
              name: 'sancion_rotulo',
              type: 'label',
              label: '31. Más: Sanciones:',
              colSpan: 4,
              labelFor: 'tipo_sancion',
            },
            {
              name: 'tipo_sancion',
              type: 'radio_group',
              label: 'Tipo de sanción',
              colSpan: 6,
              path: 'ajusteDeclaracion.idTipoSancion',
              dataSource: { catalog: CATALOG_TIPOS_SANCION },
              inlineOptions: true,
            },
            {
              name: 'valor_sancion',
              type: 'number',
              label: 'Valor de la sanción',
              colSpan: 6,
              path: 'ajusteDeclaracion.valorSancion',
              required: true,
              min: 0,
              // Sin alwaysDisabled: el bloqueo lo decide el script (computed se trata como
              // disabled). Lectura con extemporaneidad, tecleable con las otras tres. number y no
              // calculated: la mitad de las veces lo escribe una persona.
              script: SANCION_EXTEMPORANEIDAD_SCRIPT,
            },
          ]),
          // Descripcion en fila propia: el 31 no cambia de forma al elegir OTRA y la fila
          // desaparece sin hueco. required a secas alcanza: un campo oculto no se valida.
          buildRow([
            {
              name: 'sancion_descripcion_rotulo',
              type: 'label',
              label: 'Describa la sanción:',
              colSpan: 5,
              // Sin visibleWhen propio: la hereda de su campo, y repetirla se desincronizaria.
              labelFor: 'descripcion_sancion',
            },
            {
              name: 'descripcion_sancion',
              type: 'text',
              label: 'Descripción de la sanción',
              placeholder: 'Describa brevemente la sanción',
              colSpan: 11,
              path: 'ajusteDeclaracion.descripcionSancion',
              required: true,
              visibleWhen: { field: 'tipo_sancion', operator: 'equals', value: TIPO_SANCION_OTRA },
            },
          ]),
          buildRow([
            {
              name: 'saldo_favor_periodo_anterior_rotulo',
              type: 'label',
              label:
                '32. Menos: Saldo a Favor del Periodo Anterior Sin Solicitud de Devolución o Compensación',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'saldo_favor_periodo_anterior',
            },
            {
              name: 'saldo_favor_periodo_anterior',
              type: 'number',
              label:
                '32. Menos: Saldo a Favor del Periodo Anterior Sin Solicitud de Devolución o Compensación',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'ajusteDeclaracion.saldoFavorPeriodoAnterior',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'total_saldo_a_cargo_rotulo',
              type: 'label',
              label: '33. Total Saldo a Cargo (Renglón 25 - 26 - 27 - 28 - 29 + 30 + 31 - 32)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'total_saldo_a_cargo',
            },
            {
              name: 'total_saldo_a_cargo',
              type: 'calculated',
              label: '33. Total Saldo a Cargo (Renglón 25 - 26 - 27 - 28 - 29 + 30 + 31 - 32)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'totalDeclaracion.totalSaldoACargo',
              alwaysDisabled: true,
              script: `return max(${SALDO_NETO}, 0);`,
            },
          ]),
          buildRow([
            {
              name: 'total_saldo_a_favor_rotulo',
              type: 'label',
              label:
                '34. Total Saldo a Favor (Renglón 25 - 26 - 27 - 28 - 29 + 30 + 31 - 32) si el resultado es menor a cero',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'total_saldo_a_favor',
            },
            {
              name: 'total_saldo_a_favor',
              type: 'calculated',
              label:
                '34. Total Saldo a Favor (Renglón 25 - 26 - 27 - 28 - 29 + 30 + 31 - 32) si el resultado es menor a cero',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'totalDeclaracion.totalSaldoAFavor',
              alwaysDisabled: true,
              script: `return max(-(${SALDO_NETO}), 0);`,
            },
          ]),
        ],
      },
      {
        title: 'Totales',
        rows: [
          // Sale del 33, ya recortado: con saldo a favor vale 0 sin escribir condicion. Mostrar el
          // saldo a favor en negativo (lo piden algunos municipios) todavia no se hace.
          buildRow([
            {
              name: 'valor_a_pagar_rotulo',
              type: 'label',
              label: '35. Valor a Pagar',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'valor_a_pagar',
            },
            {
              name: 'valor_a_pagar',
              type: 'calculated',
              label: '35. Valor a Pagar',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              excluded: true,
              alwaysDisabled: true,
              script: 'return {{total_saldo_a_cargo}};',
            },
          ]),
          buildRow([
            {
              name: 'descuento_pronto_pago_rotulo',
              type: 'label',
              label:
                '36. Descuento Por Pronto Pago (Si Existe, Liquídelo Según el Acuerdo Municipal o Distrital)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'descuento_pronto_pago',
            },
            {
              name: 'descuento_pronto_pago',
              type: 'number',
              label:
                '36. Descuento Por Pronto Pago (Si Existe, Liquídelo Según el Acuerdo Municipal o Distrital)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'totalDeclaracion.descuentoProntoPago',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'interes_mora_rotulo',
              type: 'label',
              label: '37. Más: Intereses de Mora',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'interes_mora',
            },
            {
              name: 'interes_mora',
              type: 'number',
              label: '37. Más: Intereses de Mora',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'totalDeclaracion.interesMora',
              required: true,
              min: 0,
              // Sin alwaysDisabled, como el 31: lectura con fecha limite, tecleable sin ella.
              script: INTERES_MORA_SCRIPT,
            },
          ]),
          buildRow([
            {
              name: 'total_a_pagar_rotulo',
              type: 'label',
              label: '38. Total a Pagar (Renglón 35 - 36 + 37)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'total_a_pagar',
            },
            {
              name: 'total_a_pagar',
              type: 'calculated',
              label: '38. Total a Pagar (Renglón 35 - 36 + 37)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'totalDeclaracion.totalDeclaracion',
              alwaysDisabled: true,
              // Resta el 34 aunque el rotulo no lo diga: sin eso, con saldo a favor se cobrarian
              // intereses sobre una deuda inexistente. Bajo 0 el resultado es saldo a favor, que va
              // en el 34.
              script:
                'return max({{valor_a_pagar}} - {{descuento_pronto_pago}} + {{interes_mora}} - {{total_saldo_a_favor}}, 0);',
            },
          ]),
        ],
      },
      {
        title: 'Pago voluntario',
        rows: [
          buildRow([
            {
              name: 'valor_aporte_voluntario_rotulo',
              type: 'label',
              label:
                '39. Liquide el Valor del Pago Voluntario (Según Instrucciones del Municipio/Distrito)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'valor_aporte_voluntario',
            },
            {
              name: 'valor_aporte_voluntario',
              type: 'number',
              label:
                '39. Liquide el Valor del Pago Voluntario (Según Instrucciones del Municipio/Distrito)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'totalDeclaracion.valorAporteVoluntario',
              required: true,
              min: 0,
            },
          ]),
          buildRow([
            {
              name: 'total_a_pagar_con_aporte_voluntario_rotulo',
              type: 'label',
              label: '40. Total a Pagar Con Pago Voluntario (Renglón 38 + 39)',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'total_a_pagar_con_aporte_voluntario',
            },
            {
              name: 'total_a_pagar_con_aporte_voluntario',
              type: 'calculated',
              label: '40. Total a Pagar Con Pago Voluntario (Renglón 38 + 39)',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              excluded: true,
              alwaysDisabled: true,
              script: 'return {{total_a_pagar}} + {{valor_aporte_voluntario}};',
            },
          ]),
          buildRow([
            {
              name: 'destino_aporte_voluntario_rotulo',
              type: 'label',
              label: 'Destino de Mi Aporte Voluntario',
              colSpan: ROTULO_COLUMNS,
              labelFor: 'destino_aporte_voluntario',
            },
            {
              name: 'destino_aporte_voluntario',
              type: 'text',
              label: 'Destino de Mi Aporte Voluntario',
              placeholder: 'Opcional: a qué destina su aporte',
              colSpan: GRID_BASE_COLUMNS - ROTULO_COLUMNS,
              path: 'descripcionAporteVoluntario',
            },
          ]),
        ],
      },
      {
        title: 'Firmas',
        subtitle: 'Contador/Revisor',
        rows: [
          buildRow([
            {
              name: 'tipo_documento_declarante',
              type: 'select',
              label: 'Tipo de documento del declarante',
              placeholder: 'Seleccione el tipo de documento',
              colSpan: 8,
              path: 'declarante.idTipoDocumento',
              required: true,
              dataSource: { catalog: CATALOG_TIPOS_DOCUMENTO },
            },
            {
              name: 'numero_documento_declarante',
              type: 'text',
              label: 'Número de documento del declarante',
              placeholder: DOCUMENTO_PLACEHOLDER,
              colSpan: 8,
              path: 'declarante.numeroDocumento',
              required: true,
              pattern: DOCUMENTO_PATTERN,
              message: DOCUMENTO_MESSAGE,
              validationOverrides: [nitOverride('tipo_documento_declarante')],
            },
          ]),
          buildRow([
            {
              name: 'nombre_completo_declarante',
              type: 'text',
              label: 'Nombre completo del declarante',
              placeholder: 'Nombres y apellidos completos',
              colSpan: GRID_BASE_COLUMNS,
              path: 'declarante.nombreCompleto',
              required: true,
            },
          ]),
          buildRow([
            {
              name: 'tipo_representante',
              type: 'toggle_group',
              label: 'Tipo de representante',
              colSpan: GRID_BASE_COLUMNS,
              path: 'responsableLegal.idTipoRepresentante',
              dataSource: { catalog: CATALOG_TIPOS_REPRESENTANTE },
            },
          ]),
          buildRow([
            {
              name: 'tipo_documento_responsable',
              type: 'select',
              label: 'Tipo de documento del responsable',
              placeholder: 'Seleccione el tipo de documento',
              colSpan: 8,
              path: 'responsableLegal.idTipoDocumento',
              enableWhen: CON_TIPO_REPRESENTANTE,
              dataSource: { catalog: CATALOG_TIPOS_DOCUMENTO },
            },
            {
              name: 'numero_documento_responsable',
              type: 'text',
              label: 'Número de documento del responsable',
              placeholder: DOCUMENTO_PLACEHOLDER,
              colSpan: 8,
              path: 'responsableLegal.numeroDocumento',
              enableWhen: CON_TIPO_REPRESENTANTE,
              pattern: DOCUMENTO_PATTERN,
              message: DOCUMENTO_MESSAGE,
              validationOverrides: [nitOverride('tipo_documento_responsable')],
            },
          ]),
          buildRow([
            {
              name: 'primer_nombre_responsable',
              type: 'text',
              label: 'Primer nombre',
              placeholder: 'Ej: Juan',
              colSpan: 4,
              path: 'responsableLegal.primerNombre',
              enableWhen: CON_TIPO_REPRESENTANTE,
            },
            {
              name: 'segundo_nombre_responsable',
              type: 'text',
              label: 'Segundo nombre',
              placeholder: 'Opcional',
              colSpan: 4,
              path: 'responsableLegal.segundoNombre',
              enableWhen: CON_TIPO_REPRESENTANTE,
            },
            {
              name: 'primer_apellido_responsable',
              type: 'text',
              label: 'Primer apellido',
              placeholder: 'Ej: Pérez',
              colSpan: 4,
              path: 'responsableLegal.primerApellido',
              enableWhen: CON_TIPO_REPRESENTANTE,
            },
            {
              name: 'segundo_apellido_responsable',
              type: 'text',
              label: 'Segundo apellido',
              placeholder: 'Opcional',
              colSpan: 4,
              path: 'responsableLegal.segundoApellido',
              enableWhen: CON_TIPO_REPRESENTANTE,
            },
          ]),
          buildRow([
            {
              name: 'celular_responsable',
              type: 'tel',
              label: 'Celular',
              placeholder: 'Ej: 3001234567',
              colSpan: 6,
              path: 'responsableLegal.celular',
              enableWhen: CON_TIPO_REPRESENTANTE,
            },
            {
              name: 'correo_responsable',
              type: 'email',
              label: 'Correo electrónico',
              placeholder: 'Ej: nombre@correo.com',
              colSpan: 5,
              path: 'responsableLegal.correoElectronico',
              enableWhen: CON_TIPO_REPRESENTANTE,
            },
            {
              name: 'numero_tarjeta_profesional',
              type: 'text',
              label: 'Número de tarjeta profesional',
              placeholder: 'Ej: 123456-T',
              colSpan: 5,
              path: 'responsableLegal.nroTarjetaProfesional',
              enableWhen: CON_TIPO_REPRESENTANTE,
            },
          ]),
        ],
      },
    ]),
    {
      roundingExceptions: FIELDS_WITHOUT_ROUNDING,
      clampedCalculated: CALCULATED_WITHOUT_NEGATIVE,
      decimals: TEMPLATE_DECIMALS,
      decimalsByField: DECIMALS_BY_FIELD,
      moneyPrefix: MONEY_PREFIX,
      suffixByField: SUFFIX_BY_FIELD,
      numberPlaceholder: NUMBER_PLACEHOLDER,
      numberMaxLength: NUMBER_MAX_LENGTH,
    },
  )

  return applyLabelStyles(steps, LABEL_CUSTOM_CSS)
}
