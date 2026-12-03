// Corre teclaSostenida.mjs para varios escenarios y frenos de CPU contra la app que este en --url
// (pnpm dev, o pnpm build + pnpm preview) y muestra una tabla como las de docs/Rendimiento.md.
//
//   node scripts/perf/medir.mjs [--escenarios=direccion,dinero,buscador] [--cpus=1,4,6]
//     [--repeticiones=1] [--url=http://localhost:5175] [--chrome=ruta] [--out=resultados.json]
//
// Con --repeticiones=N corre cada combinacion N veces y muestra la mediana de cada numero: una
// corrida suelta puede traer un hueco de mas por algo ajeno a la app (el antivirus, otra ventana).
// El buscador suma una segunda tabla: cuanto tarda en abrirse la lista de actividades.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import path from 'node:path'

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [clave, valor] = arg.replace(/^--/, '').split('=')
    return [clave, valor ?? 'true']
  }),
)

const escenarios = (args.escenarios ?? 'direccion,dinero,buscador').split(',')
const cpus = (args.cpus ?? '1,4,6').split(',')
const repeticiones = Number(args.repeticiones ?? 1)
const reenviar = ['url', 'chrome', 'puerto', 'municipio']
  .filter((clave) => args[clave])
  .map((clave) => `--${clave}=${args[clave]}`)
const medidor = path.join(import.meta.dirname, 'teclaSostenida.mjs')

function mediana(valores) {
  const ordenados = [...valores].sort((a, b) => a - b)
  return ordenados[Math.floor((ordenados.length - 1) / 2)]
}

const filas = []
const aperturas = []
const todas = []
for (const escenario of escenarios) {
  for (const cpu of cpus) {
    const corridas = []
    for (let vuelta = 1; vuelta <= repeticiones; vuelta += 1) {
      process.stderr.write(`${escenario} a ${cpu}x, corrida ${vuelta} de ${repeticiones}...\n`)
      try {
        const salida = execFileSync(
          process.execPath,
          [medidor, `--escenario=${escenario}`, `--cpu=${cpu}`, ...reenviar],
          { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], timeout: 300000 },
        )
        corridas.push(JSON.parse(salida))
      } catch (error) {
        filas.push({ escenario, cpu: `${cpu}x`, error: String(error.message).split('\n')[0] })
      }
    }
    if (corridas.length === 0) continue

    todas.push(...corridas)
    const m = (leer) => mediana(corridas.map(leer))
    const retraso = (clave) => m((r) => r.retrasoPorTeclaMs[clave])
    filas.push({
      escenario,
      modo: corridas[0].modo,
      cpu: corridas[0].cpu,
      'retraso por tecla ms (mediana / p95 / max)': `${retraso('mediana')} / ${retraso('p95')} / ${retraso('max')}`,
      'cuadros con letras nuevas': `${m((r) => r.cuadrosConLetrasNuevas)} de ${corridas[0].teclasEnviadas}`,
      'max letras de golpe': m((r) => r.maxLetrasDeGolpe),
      'pantalla congelada ms': m((r) => r.pantallaCongeladaMs),
      'hilo por tecla ms': m((r) => r.hiloPorTeclaMs.total),
      'componentes por tecla': m((r) => r.componentesPorTecla),
    })
    if (corridas[0].aperturaListaMs) {
      aperturas.push({
        modo: corridas[0].modo,
        cpu: corridas[0].cpu,
        'primer cuadro ms': m((r) => r.aperturaListaMs.primerCuadro),
        // Sin dato si la lista no se completo en 30 s.
        'lista completa ms': m((r) => r.aperturaListaMs.completa ?? Infinity),
      })
    }
  }
}

console.table(filas)
if (aperturas.length > 0) {
  console.log('')
  console.log('Abrir la lista de actividades, desde el clic:')
  console.table(aperturas)
}
if (args.out)
  writeFileSync(args.out, JSON.stringify({ filas, aperturas, corridas: todas }, null, 2))
