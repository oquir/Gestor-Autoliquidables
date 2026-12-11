// El arnes del motor (pnpm verify): corre el JSON real contra el runtime y afirma que los renglones calculan bien; escenarios en multiplos de 1000 para que el rounding sea neutro.

import type { DeclaracionIcaE } from '../src/types/declaracionIca'
import { coerceIcaPayload, flattenLeaves } from '../src/lib/payloadSchema/payloadSchema'
import formSchemaMock from '../src/data/formSchema.mock.json'
import type { CityDto, DepartmentDto } from '../src/types'
import { CATALOGOS_SOPORTADOS, resolverCatalogo } from '../src/lib/catalogResolver/catalogResolver'
import type { CatalogosDisponibles } from '../src/lib/catalogResolver/catalogResolver.types'
import { buildRuntimeContext } from '../src/lib/contextTables/contextTables'
import {
  buildPayload,
  buildRuntimeModel,
  checkKey,
  createInitialState,
  hasReservedPathKey,
  isOptionBasedField,
  mappedFieldCount,
  resolveRuntime,
  unsupportedRequires,
  validateRuntime,
  visibleSteps,
} from '../src/lib/form-runtime'
import type {
  PreviewState,
  RuntimeSnapshot,
  RuntimeValues,
  ValidationResult,
} from '../src/types/formRuntime'
import type { SchemaLeaf } from '../src/lib/payloadSchema/payloadSchema.types'
import type { CatalogOption } from '../src/types/catalog'
import type {
  ExportedField,
  ExportedGroupCheck,
  ExportedRepeatableGroup,
  FormExport,
} from '../src/types/formSchema'

// El calco del contrato ya se comprueba por tipos en checkContract.ts; aca solo hace falta el valor.
const form: FormExport = formSchemaMock as unknown as FormExport
const model = buildRuntimeModel(form)

const grupo: ExportedRepeatableGroup | undefined = [...model.groupsById.values()].find(
  (candidato) => candidato.name === 'actividades',
)
const check: ExportedGroupCheck | undefined = grupo?.checks?.[0]
if (!grupo || !check) throw new Error('El JSON no trae el grupo "actividades" con su check.')
const GRUPO: string = grupo.groupId
const CHECK: string = check.id

// --- Arnes ------------------------------------------------------------------------------------

let corridos = 0
let fallos = 0

function ok(nombre: string, condicion: boolean, detalle = ''): void {
  corridos += 1
  if (condicion) {
    console.log(`  ok    ${nombre}`)
    return
  }

  fallos += 1
  console.log(`  FALLA ${nombre}${detalle ? `\n          ${detalle}` : ''}`)
}

function igual(nombre: string, actual: unknown, esperado: unknown): void {
  ok(
    nombre,
    Object.is(actual, esperado),
    `esperado ${JSON.stringify(esperado)}, obtenido ${JSON.stringify(actual)}`,
  )
}

function titulo(texto: string): void {
  console.log(`\n${texto}`)
}

// --- Escenarios -------------------------------------------------------------------------------

interface Escenario {
  valores?: RuntimeValues
  actividades?: RuntimeValues[]
}

function correr({ valores = {}, actividades }: Escenario): RuntimeSnapshot {
  const state: PreviewState = createInitialState(model)
  state.values = { ...state.values, ...valores }
  if (actividades) state.groups[GRUPO] = actividades

  return resolveRuntime(model, state)
}

const raiz = (snapshot: RuntimeSnapshot, campo: string): unknown => snapshot.root.values[campo]
const fila = (snapshot: RuntimeSnapshot, indice: number, campo: string): unknown =>
  snapshot.groups[GRUPO]?.[indice]?.values[campo]

// Tres actividades que suman 75.000.000, justo el renglon 16 del escenario base.
const ACTIVIDADES: RuntimeValues[] = [
  { actividad: '11', codigo_actividad: '4711', ingresos_gravados: 40_000_000, tarifa_x_mil: 5 },
  { actividad: '22', codigo_actividad: '5611', ingresos_gravados: 25_000_000, tarifa_x_mil: 8 },
  { actividad: '33', codigo_actividad: '6201', ingresos_gravados: 10_000_000, tarifa_x_mil: 10 },
]

const INTRO: RuntimeValues = {
  periodo_anio: '2025',
  id_periodo_anual: '1',
  id_tipo_declaracion: '1',
}

const NIT: RuntimeValues = { tipo_documento: '2', numero_documento: '900123456' }
const CEDULA: RuntimeValues = { tipo_documento: '1', numero_documento: '1090123456' }

const BASE: RuntimeValues = {
  ...INTRO,
  ...NIT,
  nombre_completo: 'Comercializadora del Norte S.A.S.',
  total_ingresos_nacionales: 100_000_000,
  ingresos_fuera_municipio: 20_000_000,
  ingresos_devoluciones_descuentos: 5_000_000,
}

const aCargo: RuntimeSnapshot = correr({ valores: BASE, actividades: ACTIVIDADES })

// --- 1. Base gravable -------------------------------------------------------------------------

titulo('Base gravable (renglones 8 a 16)')
igual(
  '8 - 9 = 10  total_ingresos_ordinarios',
  raiz(aCargo, 'total_ingresos_ordinarios'),
  80_000_000,
)
igual(
  '10 - 11..15 = 16  total_ingresos_gravables',
  raiz(aCargo, 'total_ingresos_gravables'),
  75_000_000,
)
ok(
  'los calculados quedan marcados como computed',
  aCargo.root.computed.total_ingresos_ordinarios === true &&
    aCargo.root.computed.total_ingresos_gravables === true,
)

// --- 2 y 3. Actividades y su agregado ----------------------------------------------------------

titulo('Actividades gravadas (el grupo repetible)')
igual('fila 0: round(40.000.000 x 5 / 1000)', fila(aCargo, 0, 'impuesto_actividad'), 200_000)
igual('fila 1: round(25.000.000 x 8 / 1000)', fila(aCargo, 1, 'impuesto_actividad'), 200_000)
igual('fila 2: round(10.000.000 x 10 / 1000)', fila(aCargo, 2, 'impuesto_actividad'), 100_000)
ok(
  'un ambito por repeticion, no una bolsa comun',
  fila(aCargo, 0, 'ingresos_gravados') === 40_000_000,
)
igual('17 = sum(impuesto_actividad) de las tres', raiz(aCargo, 'total_impuesto'), 500_000)

// --- 4. Impuesto a cargo -----------------------------------------------------------------------

titulo('Impuesto a cargo (renglones 17 a 25)')
igual('19 = 17 + 18', raiz(aCargo, 'total_impuesto_industria_comercio'), 500_000)
igual('20 = 19 x 0,15  impuesto_avisos_tableros', raiz(aCargo, 'impuesto_avisos_tableros'), 75_000)
igual('23 = 20 x 0,03  sobretasa_bomberil', raiz(aCargo, 'sobretasa_bomberil'), 15_000)
igual(
  '25 = 19 + 20 + 21 + 22 + 23  total_impuesto_a_cargo',
  raiz(aCargo, 'total_impuesto_a_cargo'),
  590_000,
)

// --- 5. La cola de la liquidacion: 33/34 -> 35 -> 38 -------------------------------------------

titulo('Cola de la liquidacion, con saldo A CARGO')
igual('33 total_saldo_a_cargo', raiz(aCargo, 'total_saldo_a_cargo'), 590_000)
igual('34 total_saldo_a_favor', raiz(aCargo, 'total_saldo_a_favor'), 0)
igual('35 valor_a_pagar (es el 33)', raiz(aCargo, 'valor_a_pagar'), 590_000)
igual('38 = max(35 - 36 + 37 - 34, 0)', raiz(aCargo, 'total_a_pagar'), 590_000)

const aFavor: RuntimeSnapshot = correr({
  valores: { ...BASE, retenciones_a_favor: 1_000_000 },
  actividades: ACTIVIDADES,
})

titulo('Cola de la liquidacion, con saldo A FAVOR')
igual('33 se recorta en 0', raiz(aFavor, 'total_saldo_a_cargo'), 0)
igual('34 recoge el neto negativo', raiz(aFavor, 'total_saldo_a_favor'), 410_000)
igual('35 es 0: con saldo a favor no hay nada que pagar', raiz(aFavor, 'valor_a_pagar'), 0)
igual('38 tambien es 0', raiz(aFavor, 'total_a_pagar'), 0)

// El "- 34" del renglon 38 no esta en el rotulo oficial: sin el, los intereses se cobrarian contra una deuda que no existe.
const conIntereses: RuntimeSnapshot = correr({
  valores: { ...BASE, retenciones_a_favor: 1_000_000, interes_mora: 500_000 },
  actividades: ACTIVIDADES,
})
igual(
  '38 con intereses (500.000) contra saldo a favor (410.000)',
  raiz(conIntereses, 'total_a_pagar'),
  90_000,
)

// --- 6. La regla del digito de verificacion ----------------------------------------------------

titulo('Digito de verificacion (logic.rules)')
const conCedula: RuntimeSnapshot = correr({ valores: { ...BASE, ...CEDULA } })
igual('con NIT la regla corre dvNit(900123456)', raiz(aCargo, 'dv'), 8)
igual('con cedula manda el script base y da 0', raiz(conCedula, 'dv'), 0)

// --- 7. La comprobacion del grupo --------------------------------------------------------------

titulo('Check del grupo: la suma de actividades contra el renglon 16')
const CLAVE_CHECK: string = checkKey(GRUPO, CHECK)
const validoCuadrado: ValidationResult = validateRuntime(model, aCargo)
ok(
  'cuadrando (75.000.000 = 75.000.000) no hay error',
  validoCuadrado.errors[CLAVE_CHECK] === undefined,
)

const descuadrado: RuntimeSnapshot = correr({
  valores: BASE,
  actividades: [
    { ...ACTIVIDADES[0], ingresos_gravados: 39_000_000 },
    ACTIVIDADES[1],
    ACTIVIDADES[2],
  ],
})
const validoDescuadrado: ValidationResult = validateRuntime(model, descuadrado)
igual(
  'descuadrando (74.000.000) el check falla con su mensaje',
  validoDescuadrado.errors[CLAVE_CHECK],
  check.message,
)

// --- 8. visibleWhen ----------------------------------------------------------------------------

titulo('visibleWhen: persona natural contra juridica')
ok('con NIT se ve nombre_completo', aCargo.root.visible.nombre_completo === true)
ok('con NIT se esconden los nombres separados', aCargo.root.visible.primer_nombre === false)
ok('con cedula se ve primer_nombre', conCedula.root.visible.primer_nombre === true)
ok('con cedula se esconde nombre_completo', conCedula.root.visible.nombre_completo === false)
ok(
  'un campo oculto no se valida',
  validateRuntime(model, aCargo).errors.primer_nombre === undefined,
)

// --- 9. zodSchemaWhen --------------------------------------------------------------------------

titulo('zodSchemaWhen: el NIT valida distinto que la cedula')
const nitLargo: RuntimeSnapshot = correr({ valores: { ...BASE, numero_documento: '9001234567' } })
ok(
  'con NIT, 10 digitos no pasan (la variante pide 6 a 9)',
  typeof validateRuntime(model, nitLargo).errors.numero_documento === 'string',
)
ok(
  'con cedula, esos mismos 10 digitos pasan',
  validateRuntime(model, conCedula).errors.numero_documento === undefined,
)

// --- 9b. Validar solo las claves reveladas -----------------------------------------------------

titulo('validateRuntime con only: solo los errores de las claves pedidas')
const soloNit: ValidationResult = validateRuntime(
  model,
  nitLargo,
  undefined,
  new Set(['numero_documento']),
)
igual(
  'sale el error de la clave pedida, el mismo que sin filtro',
  soloNit.errors.numero_documento,
  validateRuntime(model, nitLargo).errors.numero_documento,
)
igual('y ningun otro', Object.keys(soloNit.errors).length, 1)
igual(
  'el check del grupo tambien se filtra por su clave',
  validateRuntime(model, descuadrado, undefined, new Set([CLAVE_CHECK])).errors[CLAVE_CHECK],
  check.message,
)
ok(
  'sin pedirla, el check descuadrado no deja error',
  validateRuntime(model, descuadrado, undefined, new Set(['direccion'])).errors[CLAVE_CHECK] ===
    undefined,
)

// --- 10. El payload ----------------------------------------------------------------------------

titulo('buildPayload')
const payload: Record<string, unknown> = buildPayload(model, aCargo)
const contribuyente = payload.contribuyente as Record<string, unknown>
const baseGravable = payload.baseGravable as Record<string, unknown>
const actividades = payload.actividades as Record<string, unknown>[]

igual('campos mapeados en el JSON', mappedFieldCount(model), 67)
igual(
  'las claves de primer nivel',
  Object.keys(payload).sort().join(','),
  [
    'actividades',
    'ajusteDeclaracion',
    'baseGravable',
    'contribuyente',
    'declarante',
    'descripcionAporteVoluntario',
    'generacionEnergiaKw',
    'idPeriodoAnual',
    'idTipoDeclaracion',
    'impuestoACargo',
    'impuestoLey56',
    'periodoAnio',
    'responsableLegal',
    'totalDeclaracion',
  ].join(','),
)
igual('el modal introductorio tambien viaja', payload.periodoAnio, '2025')
igual('contribuyente.numeroDocumento', contribuyente.numeroDocumento, '900123456')
igual('contribuyente.digitoVerificacion', contribuyente.digitoVerificacion, 8)
igual(
  'contribuyente.nombreCompleto',
  contribuyente.nombreCompleto,
  'Comercializadora del Norte S.A.S.',
)
ok('lo oculto no viaja (primerNombre con NIT)', !('primerNombre' in contribuyente))
igual('baseGravable.totalIngresosGravables', baseGravable.totalIngresosGravables, 75_000_000)
igual('actividades[] se expande a una entrada por repeticion', actividades.length, 3)
igual('actividades[1].idActividad', actividades[1].idActividad, '22')
igual('actividades[1].ingresoGravado', actividades[1].ingresoGravado, 25_000_000)
igual('actividades[1].tarifaXMil', actividades[1].tarifaXMil, 8)
igual('actividades[1].valorImpuestoActividad', actividades[1].valorImpuestoActividad, 200_000)
igual(
  'lo excluido no viaja (codigo_actividad)',
  Object.keys(actividades[0]).sort().join(','),
  'idActividad,ingresoGravado,tarifaXMil,valorImpuestoActividad',
)

// --- 11. Salud del modelo ----------------------------------------------------------------------

titulo('Salud del modelo')
igual('sin dependencias circulares', aCargo.cycle, null)
ok(
  'sin problemas de script ni de schema',
  validoCuadrado.issues.length === 0,
  JSON.stringify(validoCuadrado.issues),
)
igual(
  '8 pasos + 2 del modal introductorio',
  `${model.steps.length}+${model.introSteps.length}`,
  '8+2',
)
igual('la grilla del contrato', model.gridBaseColumns, 16)
igual('el tipo de declaracion sale de projectMeta.formType', model.declaracion, 'ica')

// --- 12. Los adaptadores de catalogo -----------------------------------------------------------

titulo('Adaptadores de catalogo (la entrada de datos reales)')
const DEPARTAMENTOS: DepartmentDto[] = [
  { idDepartamento: 5, departamento: 'Antioquia' },
  { idDepartamento: 76, departamento: 'Valle del Cauca' },
]
const CIUDADES: CityDto[] = [
  { idCiudad: 1, idDepartamento: 5, ciudad: 'Medellin' },
  { idCiudad: 2, idDepartamento: 5, ciudad: 'Envigado' },
  { idCiudad: 3, idDepartamento: 76, ciudad: 'Cali' },
]
const CATALOGOS: CatalogosDisponibles = {
  departments: DEPARTAMENTOS,
  cities: CIUDADES,
  documents: [{ idTipoDocumento: 2, tipoDocumento: 'NIT' }],
  activities: [{ idActividad: 101, codigoCIIU: '4711', descripcion: 'Comercio al por menor' }],
}

const departamentos: CatalogOption[] = resolverCatalogo('departamentos', CATALOGOS)
ok('el id del departamento viaja como TEXTO', typeof departamentos[0].id === 'string')
igual('...y conserva el valor del DTO', departamentos[0].id, '5')
igual('...y la etiqueta sale del nombre', departamentos[0].label, 'Antioquia')

const municipios: CatalogOption[] = resolverCatalogo('municipios', CATALOGOS, '5')
igual(
  'municipios devuelve solo las ciudades del departamento padre',
  municipios.map((opcion) => opcion.label).join(','),
  'Medellin,Envigado',
)
ok(
  '...con el id tambien como texto',
  municipios.every((opcion) => typeof opcion.id === 'string'),
)
igual(
  'el padre entra como numero y filtra igual',
  resolverCatalogo('municipios', CATALOGOS, 76).length,
  1,
)
igual(
  'sin padre elegido el catalogo parametrizado va vacio',
  resolverCatalogo('municipios', CATALOGOS, '').length,
  0,
)

const actividades2: CatalogOption[] = resolverCatalogo('actividades', CATALOGOS)
igual('la actividad lleva su CIIU en `code` (lo copia el fill)', actividades2[0].code, '4711')
ok(
  'la actividad lleva tarifa -- MOCK, el endpoint no la trae',
  typeof actividades2[0].tarifa === 'number',
)
igual('tipos_documento adapta su DTO', resolverCatalogo('tipos_documento', CATALOGOS)[0].id, '2')

const mockeados: string[] = [
  'tipos_persona',
  'periodos_anuales',
  'tipos_declaracion',
  'tipos_sancion',
  'anios_gravables',
  'clasificaciones_contribuyente',
  'tipos_representante',
]
igual(
  'los siete catalogos sin endpoint responden desde el mock',
  mockeados.filter((nombre) => resolverCatalogo(nombre, CATALOGOS).length > 0).length,
  7,
)

// Un campo con opciones que no trae las suyas ni un catalogo que este consumidor sepa traer queda
// vacio, y si es obligatorio no hay forma de seguir (asi quedo el ano gravable hasta 2026-12-01).
const todosLosCampos: ExportedField[] = [
  ...(form.setupConfig.introModal?.steps ?? []).flatMap((paso) =>
    paso.rows.flatMap((r) => r.fields),
  ),
  // Las filas del grupo repetible estan en step.rows (con groupId): no hace falta recorrer groups.
  ...form.formSchema.steps.flatMap((paso) => paso.rows.flatMap((r) => r.fields)),
]
const sinOpciones: string[] = todosLosCampos
  .filter((campo) => isOptionBasedField(campo.type))
  .filter((campo) => {
    if (campo.options && campo.options.length > 0) return false
    const catalogo: string | undefined = campo.dataSource?.catalog
    if (!catalogo || !CATALOGOS_SOPORTADOS.has(catalogo)) return true
    // Un catalogo con padre arranca vacio a proposito: se llena al elegir el padre.
    return !campo.dataSource?.dependsOn && resolverCatalogo(catalogo, CATALOGOS).length === 0
  })
  .map((campo) => campo.name)
ok(
  'ningun campo con opciones del JSON queda sin opciones',
  sinOpciones.length === 0,
  sinOpciones.join(', '),
)

const anios: CatalogOption[] = resolverCatalogo('anios_gravables', CATALOGOS)
const anioActual: number = new Date().getFullYear()
igual(
  'el ano gravable mas reciente es el anterior al actual (ICA declara el ano vencido)',
  anios[0]?.id,
  String(anioActual - 1),
)
const reglas = buildRuntimeContext('ica').reglas ?? []
ok(
  'cada ano gravable tiene fecha limite en la tabla de ejemplo (si no, no hay sancion ni mora)',
  anios.every((anio) => reglas.some((regla) => String(regla.anio) === anio.id)),
  anios.map((anio) => anio.id).join(','),
)
ok(
  'tipos_sancion trae los ids "1" y "4", que el JSON tiene escritos a mano',
  ['1', '4'].every((id) => resolverCatalogo('tipos_sancion', CATALOGOS).some((o) => o.id === id)),
)
igual(
  'un catalogo que este consumidor no conoce no rompe',
  resolverCatalogo('inexistente', CATALOGOS).length,
  0,
)

// --- 13. La coercion del payload al contrato del backend ---------------------------------------

titulo('Coercion del payload (los ids salen del formulario como texto)')
const crudo: Record<string, unknown> = buildPayload(model, aCargo)
const contribuyenteCrudo = crudo.contribuyente as Record<string, unknown>
const enviado: DeclaracionIcaE = coerceIcaPayload(crudo)

ok(
  'antes de coercionar, el id de tipo de documento es texto',
  contribuyenteCrudo.idTipoDocumento === '2',
)
igual('despues es numero', enviado.contribuyente?.idTipoDocumento, 2)
igual(
  'el numero de documento SIGUE siendo texto',
  typeof enviado.contribuyente?.numeroDocumento,
  'string',
)
igual('el id de la actividad pasa a numero', enviado.actividades?.[0]?.idActividad, 11)
igual('periodoAnio pasa a numero', enviado.periodoAnio, 2025)
igual(
  'un importe que ya era numero no se toca',
  enviado.baseGravable?.totalIngresosGravables,
  75_000_000,
)
const hojas: SchemaLeaf[] = flattenLeaves()
igual('el contrato del backend declara 75 hojas', hojas.length, 75)
igual('...3 de ellas las pone el host', hojas.filter((hoja) => hoja.providedByHost).length, 3)
// Las cinco que sobran son hojas del backend que este JSON no captura (juegos permitidos, estampilla, etc.), no un error del port.
igual(
  '...67 las mapea el JSON, asi que 5 quedan sin capturar',
  hojas.filter((hoja) => !hoja.providedByHost).length - mappedFieldCount(model),
  5,
)

// --- Lo portado del maketador el 2026-11-30 ----------------------------------------------------

titulo('projectMeta.requires (rechazar lo que este consumidor no sabe hacer)')
igual(
  'el ICA de fabrica pide solo palabras conocidas',
  unsupportedRequires(form.projectMeta.requires, CATALOGOS_SOPORTADOS).length,
  0,
)
ok(
  'una palabra nueva del emisor bloquea la carga',
  unsupportedRequires(['type:firma', 'field.algoNuevo'], CATALOGOS_SOPORTADOS).length === 2,
)
igual(
  'un catalogo que el resolutor no trae tambien bloquea',
  unsupportedRequires(['catalog:ciudades_del_mundo'], CATALOGOS_SOPORTADOS)[0],
  'catalog:ciudades_del_mundo',
)
igual(
  'un JSON viejo sin requires pasa',
  unsupportedRequires(undefined, CATALOGOS_SOPORTADOS).length,
  0,
)

titulo('dvNit con el NIT escrito con puntos (el NIT es texto)')
const nitConPuntos: RuntimeSnapshot = correr({
  valores: { ...BASE, numero_documento: '900.123.456' },
})
igual('dvNit("900.123.456") da lo mismo que sin puntos', raiz(nitConPuntos, 'dv'), 8)

// Un formulario minimo: el ICA no usa fechas, conceptos ni pasos ocultos, y el motor tiene que
// ejecutarlos igual.
const campo = (
  extra: Partial<ExportedField> & Pick<ExportedField, 'name' | 'type'>,
): ExportedField => ({
  fieldId: `id-${extra.name}`,
  label: extra.name,
  colStart: 1,
  colSpan: 4,
  styles: {},
  validations: {},
  logic: {},
  ...extra,
})

const mini: FormExport = {
  projectMeta: { formId: 'mini', formType: null, version: '1.0.0', createdAt: '', requires: [] },
  setupConfig: { hasIntroModal: false },
  formSchema: {
    gridBaseColumns: 4,
    steps: [
      {
        stepId: 'visible',
        title: 'Visible',
        rows: [
          {
            rowId: 'r1',
            columns: 4,
            fields: [
              campo({
                name: 'fecha',
                type: 'date',
                dateFormat: 'DD/MM/YYYY',
                apiBinding: { kind: 'mapped', path: 'datos.fecha' },
              }),
              campo({
                name: 'periodo',
                type: 'date',
                dateRange: true,
                dateFormat: 'YYYYMMDD',
                apiBinding: { kind: 'mapped', path: 'datos.periodo' },
              }),
              campo({
                name: 'correo',
                type: 'email',
                apiBinding: { kind: 'concept', idConcepto: 7, tipo: 'texto' },
              }),
              campo({
                name: 'sector',
                type: 'select',
                options: [{ id: 'a', label: 'Agro' }],
                apiBinding: { kind: 'concept', idConcepto: 9, tipo: 'texto' },
              }),
              campo({
                name: 'sin_id',
                type: 'text',
                apiBinding: { kind: 'concept', tipo: 'texto' },
              }),
              campo({
                name: 'malicioso',
                type: 'text',
                apiBinding: { kind: 'mapped', path: '__proto__.contaminado' },
              }),
            ],
          },
        ],
      },
      {
        stepId: 'oculto',
        title: 'Oculto',
        hidden: true,
        rows: [
          {
            rowId: 'r2',
            columns: 4,
            fields: [
              campo({
                name: 'aporte',
                type: 'calculated',
                logic: {
                  script: { source: '', compiled: 'return 5000;', reads: [] },
                },
                apiBinding: { kind: 'mapped', path: 'datos.aporte' },
              }),
            ],
          },
        ],
      },
    ],
  },
}

const miniModel = buildRuntimeModel(mini)
const miniState: PreviewState = createInitialState(miniModel)
miniState.values = {
  ...miniState.values,
  fecha: '2026-03-31',
  periodo: { desde: '2026-01-01', hasta: '2026-02-28' },
  correo: 'pagos@empresa.co',
  sector: 'a',
  sin_id: 'no viaja',
  malicioso: 'x',
}
const miniPayload = buildPayload(miniModel, resolveRuntime(miniModel, miniState)) as {
  datos?: { fecha?: unknown; periodo?: { desde?: unknown; hasta?: unknown }; aporte?: unknown }
  conceptos?: { idConcepto: number; valorTexto?: string }[]
}

titulo('Fechas: AAAA-MM-DD por dentro, el formato del campo solo en el payload')
igual('la fecha sale en DD/MM/YYYY', miniPayload.datos?.fecha, '31/03/2026')
igual(
  'el rango sale con cada punta formateada (desde)',
  miniPayload.datos?.periodo?.desde,
  '20260101',
)
igual('...(hasta)', miniPayload.datos?.periodo?.hasta, '20260228')

titulo('Conceptos tributarios (lista aparte del payload)')
igual('solo viajan los que tienen id valido', miniPayload.conceptos?.length, 2)
igual('el correo va como texto', miniPayload.conceptos?.[0]?.valorTexto, 'pagos@empresa.co')
igual('una opcion viaja por su texto, no por su id', miniPayload.conceptos?.[1]?.valorTexto, 'Agro')
ok('el ICA, sin conceptos, no manda la clave', !('conceptos' in payload))

titulo('Rutas reservadas (el JSON es ajeno: no puede tocar Object.prototype)')
ok('__proto__ en una ruta no contamina', !('contaminado' in ({} as Record<string, unknown>)))
ok('hasReservedPathKey reconoce el tramo', hasReservedPathKey('a[0].constructor.b'))

titulo('Pasos ocultos (step.hidden)')
igual('no se cuentan entre los que se navegan', visibleSteps(miniModel).length, 1)
igual('pero su calculado viaja en el payload', miniPayload.datos?.aporte, 5000)

// --- 14. Probar las reglas con el RuntimeContext  ---------------------------------------

titulo('Reglas con RuntimeContext: uvt() dentro de logic.rules')

const miniUvt: FormExport = {
  projectMeta: {
    formId: 'mini-uvt',
    formType: null,
    version: '1.0.0',
    createdAt: '',
    requires: [],
  },
  setupConfig: { hasIntroModal: false },
  formSchema: {
    gridBaseColumns: 4,
    steps: [
      {
        stepId: 's1',
        title: 'Paso 1',
        rows: [
          {
            rowId: 'r1',
            columns: 4,
            fields: [
              campo({
                name: 'aplica',
                type: 'checkbox',
              }),
              campo({
                name: 'minimo',
                type: 'number',
                logic: {
                  rules: [
                    {
                      id: 'regla-uvt',
                      matchAll: true,
                      when: [{ field: 'aplica', operator: 'equals', value: true }],
                      effects: [
                        {
                          id: 'efecto-uvt',
                          kind: 'script',
                          script: {
                            source: 'return uvt() * 10;',
                            compiled: 'return uvt() * 10;',
                            reads: [],
                          },
                        },
                      ],
                    },
                  ],
                },
              }),
              campo({
                name: 'minimo_control',
                type: 'calculated',
                logic: {
                  script: {
                    source: 'return uvt() * 10;',
                    compiled: 'return uvt() * 10;',
                    reads: [],
                  },
                },
              }),
            ],
          },
        ],
      },
    ],
  },
}

const uvtModel = buildRuntimeModel(miniUvt)
const uvtContext = buildRuntimeContext('ica', '2026-06-01') // Carga tablas de fábrica (UVT 2026 = 52.374)

// Escenario 1: aplica = false (control funciona, regla no dispara)
const uvtSinAplicarState: PreviewState = createInitialState(uvtModel)
uvtSinAplicarState.values.aplica = false
const uvtSinAplicarSnap: RuntimeSnapshot = resolveRuntime(uvtModel, uvtSinAplicarState, uvtContext)

igual(
  'control: script directo del campo lee UVT 2026 (52.374 * 10)',
  uvtSinAplicarSnap.root.values.minimo_control,
  523_740,
)
ok(
  'con aplica = false, la regla no asigna 523.740',
  uvtSinAplicarSnap.root.values.minimo !== 523_740,
)

// Escenario 2: aplica = true (la regla debe recibir RuntimeContext y calcular 523.740)
const uvtAplicandoState: PreviewState = createInitialState(uvtModel)
uvtAplicandoState.values.aplica = true
const uvtAplicandoSnap: RuntimeSnapshot = resolveRuntime(uvtModel, uvtAplicandoState, uvtContext)

igual(
  'regla con efecto script: recibe RuntimeContext y calcula uvt() * 10 = 523.740',
  uvtAplicandoSnap.root.values.minimo,
  523_740,
)
ok(
  'sin errores de compilacion o ejecucion en la regla',
  validateRuntime(uvtModel, uvtAplicandoSnap).issues.length === 0,
  JSON.stringify(validateRuntime(uvtModel, uvtAplicandoSnap).issues),
)

// --- 15. Cobertura completa del contrato ------------

titulo('Cobertura de tipos y opciones del contrato')

const contratoCompleto: FormExport = {
  projectMeta: {
    formId: 'contrato-completo',
    formType: null,
    version: '1.0.0',
    createdAt: '',
    requires: [],
  },
  setupConfig: { hasIntroModal: false },
  formSchema: {
    gridBaseColumns: 4,
    prelude: 'const multiplicarPorDos = (n) => Number(n || 0) * 2;',
    steps: [
      {
        stepId: 's1',
        title: 'Controles completos',
        rows: [
          {
            rowId: 'r1',
            columns: 4,
            styles: { backgroundColor: '#f8fafc', padding: '12px' },
            fields: [
              campo({
                name: 'acepta_terminos',
                type: 'checkbox',
                validations: { zodSchema: 'z.literal(true)' },
                apiBinding: { kind: 'mapped', path: 'datos.aceptaTerminos' },
              }),
              campo({
                name: 'canales',
                type: 'checkbox_group',
                options: [
                  { id: 'email', label: 'Correo electrónico' },
                  { id: 'sms', label: 'SMS' },
                ],
                validations: { zodSchema: 'z.array(z.string()).min(1)' },
                apiBinding: { kind: 'mapped', path: 'datos.canales' },
              }),
              campo({
                name: 'observaciones',
                type: 'textarea',
                placeholder: 'Escribe tus observaciones aquí',
                maxLength: 200,
                tooltip: {
                  content: [],
                  position: 'top',
                  styles: { maxWidth: '240px' },
                },
                validations: { zodSchema: 'z.string().min(5)' },
                apiBinding: { kind: 'mapped', path: 'datos.observaciones' },
              }),
              campo({
                name: 'nota_informativa',
                type: 'rich_text',
                content: [],
              }),
            ],
          },
          {
            rowId: 'r2',
            columns: 4,
            fields: [
              campo({
                name: 'municipio_sugerido',
                type: 'datalist',
                suggestions: ['Medellín', 'Envigado', 'Bello'],
                validations: { zodSchema: 'z.string().min(1)' },
                apiBinding: { kind: 'mapped', path: 'datos.municipioSugerido' },
              }),
              campo({
                name: 'soporte_pdf',
                type: 'file',
                fileConfig: { acceptedFormats: ['.pdf'], maxSizeMB: 5 },
                apiBinding: { kind: 'mapped', path: 'datos.soporte' },
              }),
              campo({
                name: 'nota_informativa',
                type: 'rich_text',
                content: { type: 'doc', content: [] } as unknown as ExportedField['content'],
                // Sin apiBinding ni zodSchema: campo presentacional puro
              }),
              campo({
                name: 'doble_calculado',
                type: 'calculated',
                logic: {
                  script: {
                    source: 'return multiplicarPorDos(2500);',
                    compiled: 'return multiplicarPorDos(2500);',
                    reads: [],
                  },
                },
                apiBinding: { kind: 'mapped', path: 'datos.dobleCalculado' },
              }),
            ],
          },
        ],
      },
    ],
  },
}

const completoModel = buildRuntimeModel(contratoCompleto)
const completoInvalido = resolveRuntime(completoModel, createInitialState(completoModel))
const erroresInvalido = validateRuntime(completoModel, completoInvalido).errors

ok(
  'checkbox obligatorio falla cuando es false',
  typeof erroresInvalido.acepta_terminos === 'string',
)
ok('checkbox_group con min(1) falla cuando esta vacio', typeof erroresInvalido.canales === 'string')
ok('textarea con min(5) falla cuando esta vacio', typeof erroresInvalido.observaciones === 'string')
ok(
  'datalist obligatorio falla cuando esta vacio',
  typeof erroresInvalido.municipio_sugerido === 'string',
)
ok(
  'rich_text presentacional nunca genera error de validacion',
  erroresInvalido.nota_informativa === undefined,
)

const completoState = createInitialState(completoModel)
completoState.values = {
  ...completoState.values,
  acepta_terminos: true,
  canales: ['email', 'sms'],
  observaciones: 'Comentario de prueba válido',
  municipio_sugerido: 'Medellín',
  soporte_pdf: {
    name: 'rut.pdf',
    size: 1024,
    type: 'application/pdf',
  } as unknown as RuntimeValues[string],
}

const completoSnap = resolveRuntime(completoModel, completoState)
const validacionOk = validateRuntime(completoModel, completoSnap)
igual(
  'con datos validos no quedan errores en ninguno de los tipos',
  Object.keys(validacionOk.errors).length,
  0,
)
igual(
  'prelude compartido funciona dentro de los scripts del formulario',
  raiz(completoSnap, 'doble_calculado'),
  5000,
)

const completoPayload = buildPayload(completoModel, completoSnap) as {
  datos?: Record<string, unknown>
}

igual('checkbox viaja como booleano al payload', completoPayload.datos?.aceptaTerminos, true)
igual(
  'checkbox_group viaja como arreglo de opciones',
  JSON.stringify(completoPayload.datos?.canales),
  JSON.stringify(['email', 'sms']),
)
igual(
  'textarea viaja con su texto',
  completoPayload.datos?.observaciones,
  'Comentario de prueba válido',
)
igual(
  'datalist viaja con el valor elegido/escrito',
  completoPayload.datos?.municipioSugerido,
  'Medellín',
)
ok('file mapeado viaja al payload', completoPayload.datos?.soporte !== undefined)
ok(
  'rich_text presentacional no viaja al payload',
  !('nota_informativa' in (completoPayload.datos ?? {})),
)

// --- Resultado ---------------------------------------------------------------------------------

console.log(
  `\n${fallos === 0 ? 'TODO OK' : 'CON FALLOS'}: ${corridos - fallos}/${corridos} comprobaciones.`,
)
if (fallos > 0) throw new Error(`${fallos} comprobaciones fallaron.`)
