// El motor solo, sin React ni navegador: lo que useIcaDeclaracion le pide en cada tecla
// (resolveRuntime + validateRuntime de lo revelado), contra el ICA de fabrica. Sirve para separar
// el costo del motor del costo de dibujar (docs/Rendimiento.md).
//
//   pnpm exec tsx --tsconfig scripts/tsconfig.json scripts/perf/motor.ts

import formSchemaMock from '../../src/data/formSchema.mock.json'
import { buildRuntimeContext, hoyEnTexto } from '../../src/lib/contextTables/contextTables'
import {
  allSteps,
  buildRuntimeModel,
  createInitialState,
  hydrateFieldSchemas,
  resolveRuntime,
  stepErrorKeys,
  validateRuntime,
} from '../../src/lib/form-runtime'
import type { PreviewState, RuntimeSnapshot } from '../../src/types/formRuntime'
import type { ExportedField, ExportedStep, FormExport } from '../../src/types/formSchema'

const CALENTAMIENTO: number = 100
const VUELTAS: number = 400

const form: FormExport = formSchemaMock as unknown as FormExport
const model = buildRuntimeModel(form)
const context = buildRuntimeContext(model.declaracion, hoyEnTexto())
const campos: ExportedField[] = [...model.rootFields, ...[...model.groupFields.values()].flat()]

// Lo que el modal de entrada deja respondido antes de llegar al primer paso.
const inicial: PreviewState = createInitialState(model)
let estado: PreviewState = {
  ...inicial,
  values: {
    ...inicial.values,
    periodo_anio: '2025',
    id_periodo_anual: '1',
    id_tipo_declaracion: '1',
  },
}

// Lo revelado tras pulsar Continuar una vez en el primer paso: sus errores son los que se siguen
// validando en cada tecla. allSteps trae primero los pasos del modal.
const primerPaso: ExportedStep | undefined = allSteps(model)[model.introSteps.length]
if (!primerPaso) throw new Error('El formulario no tiene pasos despues del modal de entrada.')
const reveladas: ReadonlySet<string> = new Set(
  stepErrorKeys(primerPaso, resolveRuntime(model, estado, context)),
)

const medidas: Record<string, number[]> = {
  'resolveRuntime (calculos y condiciones)': [],
  'validateRuntime de lo revelado (en cada tecla)': [],
  'validateRuntime completo (al pulsar Enviar)': [],
  'hydrateFieldSchemas (los validadores, ya en cache)': [],
  'por tecla: resolve + validar lo revelado': [],
}

for (let vuelta = 0; vuelta < CALENTAMIENTO + VUELTAS; vuelta += 1) {
  // Una letra mas en Direccion, como la tecla sostenida del medidor del navegador.
  estado = {
    ...estado,
    values: { ...estado.values, direccion: `Calle 10 # 5-${'a'.repeat(vuelta % 40)}` },
  }

  const t0: number = performance.now()
  const snapshot: RuntimeSnapshot = resolveRuntime(model, estado, context)
  const t1: number = performance.now()
  validateRuntime(model, snapshot, context, reveladas)
  const t2: number = performance.now()
  validateRuntime(model, snapshot, context)
  const t3: number = performance.now()
  hydrateFieldSchemas(campos)
  const t4: number = performance.now()

  if (vuelta < CALENTAMIENTO) continue

  medidas['resolveRuntime (calculos y condiciones)'].push(t1 - t0)
  medidas['validateRuntime de lo revelado (en cada tecla)'].push(t2 - t1)
  medidas['validateRuntime completo (al pulsar Enviar)'].push(t3 - t2)
  medidas['hydrateFieldSchemas (los validadores, ya en cache)'].push(t4 - t3)
  medidas['por tecla: resolve + validar lo revelado'].push(t2 - t0)
}

function resumir(valores: number[]): Record<string, number> {
  const ordenados: number[] = [...valores].sort((a, b) => a - b)
  const en = (p: number): number =>
    ordenados[Math.min(ordenados.length - 1, Math.floor(p * ordenados.length))]
  const redondear = (n: number): number => Math.round(n * 1000) / 1000

  return {
    'mediana ms': redondear(en(0.5)),
    'p95 ms': redondear(en(0.95)),
    'max ms': redondear(ordenados[ordenados.length - 1]),
  }
}

console.log(
  `ICA de fabrica: ${campos.length} campos, ${reveladas.size} claves reveladas, ${VUELTAS} teclas`,
)
console.table(
  Object.fromEntries(
    Object.entries(medidas).map(([nombre, valores]) => [nombre, resumir(valores)]),
  ),
)
