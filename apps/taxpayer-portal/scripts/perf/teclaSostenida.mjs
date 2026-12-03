// Mide como se siente escribir en el portal. Abre Chrome (o Edge) sin ventana con un perfil limpio,
// frena la CPU como el panel Performance de DevTools, contesta el modal de entrada y deja una tecla
// presionada en un campo como lo hace Windows: una repeticion cada 33 ms. Las teclas no esperan a
// la pagina: si va atrasada hacen fila, igual que con un teclado de verdad, y eso es el tiron.
// Ver docs/Rendimiento.md.
//
//   node scripts/perf/teclaSostenida.mjs [--escenario=direccion|dinero|buscador] [--cpu=4]
//     [--url=http://localhost:5175] [--perfil-cpu] [--out=resultado.json] [--chrome=ruta] [--ventana]
//
// Necesita la app corriendo (pnpm dev, o pnpm build + pnpm preview) y el ICA de fabrica: los ids
// de campo que se usan son los suyos. Imprime un JSON con el resumen.
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [clave, valor] = arg.replace(/^--/, '').split('=')
    return [clave, valor ?? 'true']
  }),
)

// Cada escenario: en que paso se mide, sobre que campo y que se teclea.
const ESCENARIOS = {
  // Paso Datos: una letra sostenida 3 segundos.
  direccion: {
    hasta: 'datos',
    selector: '#campo-direccion',
    letra: 'a',
    teclas: 90,
    intervalo: 33,
  },
  // Paso Base gravable: un digito sostenido; dispara los calculos encadenados de los renglones.
  dinero: {
    hasta: 'base',
    selector: '#campo-total_ingresos_nacionales',
    letra: '5',
    teclas: 40,
    intervalo: 33,
  },
  // Paso Actividades gravadas: una frase, una letra cada 60 ms, con la lista de actividades abierta.
  buscador: {
    hasta: 'actividades',
    selector: 'dialog input',
    texto: 'comercio al por menor',
    intervalo: 60,
  },
}

const NOMBRE_ESCENARIO = args.escenario ?? 'direccion'
const ESCENARIO = ESCENARIOS[NOMBRE_ESCENARIO]
if (!ESCENARIO) {
  console.error(
    `Escenario desconocido: ${NOMBRE_ESCENARIO}. Hay: ${Object.keys(ESCENARIOS).join(', ')}`,
  )
  process.exit(1)
}
const TECLAS = ESCENARIO.texto ? ESCENARIO.texto.length : ESCENARIO.teclas
const BASE = args.url ?? 'http://localhost:5175'
const CPU = Number(args.cpu ?? 4)
// El ICA de fabrica se carga para cualquier municipio de las semillas; Villeta es el de siempre.
const MUNICIPIO = args.municipio ?? '25875'
const PUERTO = Number(args.puerto ?? 9333)
const PERFIL_CPU = args['perfil-cpu'] === 'true'

function buscarNavegador() {
  if (args.chrome) return args.chrome

  const programas = [
    process.env.PROGRAMFILES,
    process.env['PROGRAMFILES(X86)'],
    process.env.LOCALAPPDATA,
  ].filter(Boolean)
  const candidatos = [
    ...programas.map((raiz) => path.join(raiz, 'Google/Chrome/Application/chrome.exe')),
    ...programas.map((raiz) => path.join(raiz, 'Microsoft/Edge/Application/msedge.exe')),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ]
  const encontrado = candidatos.find((candidato) => existsSync(candidato))
  if (!encontrado) {
    console.error(
      'No se encontro Chrome ni Edge. Indique la ruta con --chrome=<ruta al ejecutable>.',
    )
    process.exit(1)
  }

  return encontrado
}

// ---------------------------------------------------------------------------------------------
// Lo que se inyecta en la pagina antes de que cargue:
// - un gancho de React DevTools minimo que, en cada commit, cuenta los componentes que se volvieron
//   a dibujar (los que hicieron trabajo) y, en desarrollo, los elementos de React creados y por
//   quien: React sube un contador antes de guardar la traza de pila de cada elemento;
// - un bucle de requestAnimationFrame que anota, cuadro a cuadro, cuantas letras ya se ven.
const INSTRUMENTO = `(() => {
  const perf = (window.__perf = { grabando: false, commits: 0, componentes: {}, elementos: {}, cuadros: [], teclas: [] })
  const HIZO_TRABAJO = 1
  const MEMO_CON_COMPARACION = 14
  let siguienteId = 1
  function nombre(fibra) {
    const tipo = fibra.type
    if (!tipo || typeof tipo === 'string') return null
    if (typeof tipo === 'function') return tipo.displayName || tipo.name || null
    if (typeof tipo === 'object') {
      const interno = tipo.render || tipo.type
      if (interno) return interno.displayName || interno.name || tipo.displayName || null
      return tipo.displayName || null
    }
    return null
  }
  function recorrer(raiz) {
    const pila = [raiz]
    while (pila.length) {
      const fibra = pila.pop()
      const previa = fibra.alternate
      // El envoltorio de un memo con comparacion propia (tag 14) es otra fibra con el mismo nombre que
      // el componente de adentro: se cuenta solo el de adentro.
      if ((previa === null || (fibra.flags & HIZO_TRABAJO) === HIZO_TRABAJO) && fibra.tag !== MEMO_CON_COMPARACION) {
        const n = nombre(fibra)
        if (n) perf.componentes[n] = (perf.componentes[n] || 0) + 1
      }
      // Un subarbol que no se toco conserva sus hijos: no hace falta bajar.
      if (previa === null || fibra.child !== previa.child) {
        for (let hijo = fibra.child; hijo; hijo = hijo.sibling) pila.push(hijo)
      }
    }
  }
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    renderers: new Map(),
    supportsFiber: true,
    isDisabled: false,
    inject(renderer) {
      const id = siguienteId++
      this.renderers.set(id, renderer)
      const internos = renderer.currentDispatcherRef
      if (internos && 'recentlyCreatedOwnerStacks' in internos) {
        let valor = internos.recentlyCreatedOwnerStacks
        Object.defineProperty(internos, 'recentlyCreatedOwnerStacks', {
          configurable: true,
          get() { return valor },
          set(nuevo) {
            if (perf.grabando && nuevo === valor + 1) {
              const despachador = internos.A
              const duenio = despachador && despachador.getOwner ? despachador.getOwner() : null
              const n = duenio ? nombre(duenio) || '?' : '(fuera de un render)'
              perf.elementos[n] = (perf.elementos[n] || 0) + 1
            }
            valor = nuevo
          },
        })
      }
      return id
    },
    onScheduleFiberRoot() {},
    onCommitFiberUnmount() {},
    onPostCommitFiberRoot() {},
    checkDCE() {},
    onCommitFiberRoot(_id, raiz) {
      if (!perf.grabando) return
      perf.commits += 1
      try { recorrer(raiz.current) } catch (error) { perf.errorRecorrido = String(error) }
    },
  }
  // Las letras que se ven, sin los separadores de miles por si algun dia se formatea al escribir.
  perf.largo = (el) => el.value.replace(/[.,]/g, '').length
  perf.empezar = (selector) => {
    const el = document.querySelector(selector)
    perf.grabando = true
    const bucle = () => {
      if (!perf.grabando) return
      perf.cuadros.push([performance.now(), perf.largo(el)])
      requestAnimationFrame(bucle)
    }
    requestAnimationFrame(bucle)
  }
  document.addEventListener('keydown', (evento) => { if (perf.grabando) perf.teclas.push(evento.timeStamp) }, true)
})()`

// Ayudantes para contestar el formulario: un <select> o un <input> controlados por React se
// cambian con el setter nativo y el evento que React escucha.
const AYUDANTES = `
  window.__elegir = (id) => {
    const el = document.getElementById(id)
    const opcion = [...el.options].find((o) => o.value)
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(el, opcion.value)
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }
  window.__escribir = (id, texto) => {
    const el = document.getElementById(id)
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, texto)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }
  window.__vaciar = (selector) => {
    const el = document.querySelector(selector)
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '')
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }
  window.__boton = (raiz, texto) =>
    [...(raiz ? document.querySelector(raiz) : document).querySelectorAll('button')].find(
      (boton) => boton.textContent.trim() === texto,
    )
`

// ---------------------------------------------------------------------------------------------
// Chrome y su protocolo de DevTools, sin dependencias: Node trae fetch y WebSocket.
const perfilChrome = mkdtempSync(path.join(os.tmpdir(), 'portal-perf-'))
const chrome = spawn(
  buscarNavegador(),
  [
    `--remote-debugging-port=${PUERTO}`,
    `--user-data-dir=${perfilChrome}`,
    ...(args.ventana === 'true' ? [] : ['--headless=new']),
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--window-size=1366,900',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    'about:blank',
  ],
  { stdio: 'ignore' },
)

async function esperarJson(url) {
  for (let intento = 0; intento < 150; intento += 1) {
    try {
      const respuesta = await fetch(url)
      if (respuesta.ok) return await respuesta.json()
    } catch {
      // Chrome todavia arranca.
    }
    await sleep(100)
  }
  throw new Error(`El navegador no respondio en ${url}`)
}

let secuencia = 0
const pendientes = new Map()
let ws = null

function enviar(metodo, parametros = {}) {
  const id = ++secuencia
  ws.send(JSON.stringify({ id, method: metodo, params: parametros }))
  return new Promise((resolve, reject) => pendientes.set(id, { resolve, reject, metodo }))
}

async function evaluar(expresion) {
  const respuesta = await enviar('Runtime.evaluate', {
    expression: expresion,
    awaitPromise: true,
    returnByValue: true,
  })
  if (respuesta.exceptionDetails) {
    const detalle = respuesta.exceptionDetails
    throw new Error(detalle.exception?.description ?? detalle.text)
  }
  return respuesta.result.value
}

async function esperar(expresion, plazo = 60000) {
  const inicio = Date.now()
  while (Date.now() - inicio < plazo) {
    if (await evaluar(`Boolean(${expresion})`)) return
    await sleep(25)
  }
  throw new Error(`Tiempo agotado esperando: ${expresion}`)
}

function codigoDeTecla(letra) {
  if (letra === ' ') return { code: 'Space', vk: 32 }
  if (/[0-9]/.test(letra)) return { code: `Digit${letra}`, vk: letra.charCodeAt(0) }
  return { code: `Key${letra.toUpperCase()}`, vk: letra.toUpperCase().charCodeAt(0) }
}

// La tecla sostenida: keyDown repetidos a ritmo fijo (autoRepeat) y un keyUp al final.
async function sostenerTecla(letra, cantidad, intervalo) {
  const { code, vk } = codigoDeTecla(letra)
  const tecla = { key: letra, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }
  const envios = []
  const inicio = performance.now()
  for (let indice = 0; indice < cantidad; indice += 1) {
    const espera = inicio + indice * intervalo - performance.now()
    if (espera > 0) await sleep(espera)
    envios.push(
      enviar('Input.dispatchKeyEvent', {
        ...tecla,
        type: 'keyDown',
        text: letra,
        unmodifiedText: letra,
        autoRepeat: indice > 0,
      }),
    )
  }
  envios.push(enviar('Input.dispatchKeyEvent', { ...tecla, type: 'keyUp' }))
  await Promise.all(envios)
}

// Una frase letra por letra, cada una abajo y arriba, a ritmo fijo.
async function teclear(texto, intervalo) {
  const envios = []
  const inicio = performance.now()
  for (let indice = 0; indice < texto.length; indice += 1) {
    const letra = texto[indice]
    const { code, vk } = codigoDeTecla(letra)
    const tecla = { key: letra, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }
    const espera = inicio + indice * intervalo - performance.now()
    if (espera > 0) await sleep(espera)
    envios.push(
      enviar('Input.dispatchKeyEvent', {
        ...tecla,
        type: 'keyDown',
        text: letra,
        unmodifiedText: letra,
      }),
    )
    envios.push(enviar('Input.dispatchKeyEvent', { ...tecla, type: 'keyUp' }))
  }
  await Promise.all(envios)
}

function percentil(valores, p) {
  if (valores.length === 0) return null
  const ordenados = [...valores].sort((a, b) => a - b)
  return ordenados[Math.min(ordenados.length - 1, Math.floor(p * ordenados.length))]
}

const r1 = (n) => (n === null || n === undefined ? null : Math.round(n * 10) / 10)

// Zona del perfil de CPU a la que pertenece cada funcion, por el archivo de donde viene.
function zona(cuadro) {
  const url = cuadro.url || ''
  if (cuadro.functionName === '(idle)') return 'inactivo'
  if (cuadro.functionName === '(program)') return 'navegador y nativo (program)'
  if (cuadro.functionName === '(garbage collector)') return 'recolector de basura'
  if (/react-dom|react_jsx|react\.js|scheduler|react-[A-Za-z0-9_-]+\.js/i.test(url)) return 'React'
  if (/zod/i.test(url)) return 'Zod'
  if (url.includes('/src/lib/form-runtime/')) return 'motor (form-runtime)'
  if (url.includes('/src/components/')) return 'componentes'
  if (url.includes('/src/hooks/')) return 'hooks'
  if (url.includes('/src/')) return 'otro src'
  if (url === '') return 'nativo/V8 (y scripts del JSON)'
  return `otro: ${url.split('/').pop().split('?')[0]}`
}

// ---------------------------------------------------------------------------------------------
try {
  const objetivos = await esperarJson(`http://127.0.0.1:${PUERTO}/json/list`)
  const pagina = objetivos.find((objetivo) => objetivo.type === 'page')
  ws = new WebSocket(pagina.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    ws.onopen = resolve
    ws.onerror = reject
  })
  ws.onmessage = (evento) => {
    const mensaje = JSON.parse(String(evento.data))
    const pendiente = mensaje.id === undefined ? null : pendientes.get(mensaje.id)
    if (!pendiente) return
    pendientes.delete(mensaje.id)
    if (mensaje.error) pendiente.reject(new Error(`${pendiente.metodo}: ${mensaje.error.message}`))
    else pendiente.resolve(mensaje.result)
  }

  await enviar('Page.enable')
  await enviar('Runtime.enable')
  await enviar('Performance.enable', { timeDomain: 'timeTicks' })
  await enviar('Page.addScriptToEvaluateOnNewDocument', { source: INSTRUMENTO })
  await enviar('Emulation.setFocusEmulationEnabled', { enabled: true })
  await enviar('Emulation.setCPUThrottlingRate', { rate: CPU })

  // La carga: desde que se pide la pagina hasta que el modal de entrada muestra su primer campo.
  const inicioCarga = Date.now()
  await enviar('Page.navigate', { url: `${BASE}/ICA?c=${MUNICIPIO}` })
  await esperar(`document.getElementById('campo-periodo_anio')`)
  const cargaMs = Date.now() - inicioCarga
  await evaluar(AYUDANTES)
  const modo = await evaluar(
    `document.querySelector('script[src="/@vite/client"]') ? 'desarrollo' : 'produccion'`,
  )

  // El modal: año y período, Siguiente; tipo de declaración, Comenzar declaración.
  const periodos = `[aria-labelledby="campo-id_periodo_anual-label"] button`
  await evaluar(`__elegir('campo-periodo_anio')`)
  await esperar(`document.querySelector('${periodos}')`)
  await evaluar(`document.querySelector('${periodos}').click()`)
  await evaluar(`__boton('[role=dialog] footer', 'Siguiente').click()`)
  await esperar(`document.getElementById('campo-id_tipo_declaracion')`)
  await evaluar(`__elegir('campo-id_tipo_declaracion')`)
  await evaluar(`__boton('[role=dialog] footer', 'Comenzar declaración').click()`)

  // Para medir un paso posterior se llena Datos con valores validos y se pulsa Continuar.
  if (ESCENARIO.hasta !== 'datos') {
    await esperar(
      `!document.querySelector('[role=dialog]') && document.getElementById('campo-tipo_documento')`,
    )
    await evaluar(`__elegir('campo-tipo_documento')`)
    await esperar(`document.getElementById('campo-primer_nombre')`)
    await evaluar(`__escribir('campo-numero_documento', '1234567')`)
    await evaluar(`__escribir('campo-primer_nombre', 'Ana')`)
    await evaluar(`__escribir('campo-primer_apellido', 'Gomez')`)
    await evaluar(`__escribir('campo-direccion', 'Calle 1')`)
    await evaluar(`__elegir('campo-departamento')`)
    await esperar(`document.getElementById('campo-municipio').options.length > 1`)
    await evaluar(`__elegir('campo-municipio')`)
    await evaluar(`__escribir('campo-telefono_celular', '3001234567')`)
    await evaluar(`__escribir('campo-correo_electronico', 'ana@correo.co')`)
    await evaluar(`__escribir('campo-numero_establecimientos', '1')`)
    await evaluar(`__elegir('campo-clasificacion_contribuyente')`)
    await sleep(300)
    await evaluar(`__boton(null, 'Continuar').click()`)
  }

  // Y Base gravable con importes validos, para llegar a Actividades gravadas.
  let aperturaLista = null
  if (ESCENARIO.hasta === 'actividades') {
    await esperar(`document.getElementById('campo-total_ingresos_nacionales')`)
    const importes = {
      total_ingresos_nacionales: '1000000',
      ingresos_fuera_municipio: '0',
      ingresos_devoluciones_descuentos: '0',
      ingresos_exportaciones: '0',
      ingresos_venta_activos: '0',
      ingresos_excluidos_no_gravados: '0',
      ingresos_exentos_municipio: '0',
    }
    for (const [nombre, importe] of Object.entries(importes)) {
      await evaluar(`__escribir('campo-${nombre}', '${importe}')`)
    }
    await sleep(300)
    await evaluar(`__boton(null, 'Continuar').click()`)
    // La lista de actividades se abre desde el campo de la primera actividad. Se mide desde el
    // clic hasta el primer cuadro pintado con la lista, y hasta el cuadro en que ya estan todas
    // sus filas (las que dice el pie, "450 de 450"): abrirla arma hasta 450 filas.
    await esperar(`document.getElementById('campo-actividad-1')`)
    aperturaLista = await evaluar(`new Promise((resolve) => {
      const inicio = performance.now()
      let primerCuadro = null
      const filas = () => document.querySelectorAll('dialog li').length
      const esperadas = () =>
        Number.parseInt(document.querySelector('dialog footer span')?.textContent ?? '', 10)
      // rAF y despues un setTimeout: corre cuando el cuadro ya se pinto.
      const revisar = () =>
        setTimeout(() => {
          const ms = performance.now() - inicio
          if (primerCuadro === null) primerCuadro = ms
          if (filas() > 0 && filas() === esperadas()) resolve({ primerCuadro, completa: ms })
          else if (ms > 30000) resolve({ primerCuadro, completa: null })
          else requestAnimationFrame(revisar)
        })
      document.getElementById('campo-actividad-1').click()
      requestAnimationFrame(revisar)
    })`)
  }

  const SELECTOR = ESCENARIO.selector
  await esperar(
    ESCENARIO.hasta === 'actividades'
      ? `document.querySelector('${SELECTOR}')`
      : `!document.querySelector('[role=dialog]') && document.querySelector('${SELECTOR}')`,
  )
  const formulario = await evaluar(
    `document.body.innerText.includes('Formulario de ejemplo') ? 'ICA de fabrica' : 'publicado'`,
  )

  // Calentamiento: unas teclas sueltas para que el JIT y los catalogos ya esten listos, como en un
  // uso normal; despues se vacia el campo.
  const letraCalentamiento = ESCENARIO.letra ?? 'b'
  await evaluar(`document.querySelector('${SELECTOR}').focus()`)
  await sostenerTecla(letraCalentamiento, 8, 120)
  await sleep(1500)
  await evaluar(`__vaciar('${SELECTOR}')`)
  await sleep(800)

  const largoInicial = await evaluar(`__perf.largo(document.querySelector('${SELECTOR}'))`)
  const metricas = async () =>
    Object.fromEntries(
      (await enviar('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
    )
  const metricasAntes = await metricas()
  if (PERFIL_CPU) {
    await enviar('Profiler.enable')
    await enviar('Profiler.setSamplingInterval', { interval: 250 })
    await enviar('Profiler.start')
  }
  await evaluar(`__perf.empezar('${SELECTOR}')`)

  if (ESCENARIO.texto) await teclear(ESCENARIO.texto, ESCENARIO.intervalo)
  else await sostenerTecla(ESCENARIO.letra, TECLAS, ESCENARIO.intervalo)
  await esperar(
    `__perf.largo(document.querySelector('${SELECTOR}')) >= ${largoInicial + TECLAS}`,
    120000,
  )
  await sleep(400)
  await evaluar(`__perf.grabando = false`)

  const perfilCpu = PERFIL_CPU ? (await enviar('Profiler.stop')).profile : null
  const metricasDespues = await metricas()
  const datos = await evaluar(
    `({ ...__perf, letras: __perf.largo(document.querySelector('${SELECTOR}')) })`,
  )

  // --- El resumen ---------------------------------------------------------------------------
  const { teclas, cuadros } = datos
  const n = teclas.length

  // Retraso de cada tecla: desde que se presiono hasta el primer cuadro en que ya se ve.
  const retrasos = []
  let cursor = 0
  for (let k = 0; k < n; k += 1) {
    while (cursor < cuadros.length && cuadros[cursor][1] < largoInicial + k + 1) cursor += 1
    if (cursor < cuadros.length) retrasos.push(cuadros[cursor][0] - teclas[k])
  }

  // Los tirones: cuantas letras aparecen de golpe en un mismo cuadro.
  const letrasPorCuadro = []
  for (let i = 1; i < cuadros.length; i += 1) {
    const nuevas = cuadros[i][1] - cuadros[i - 1][1]
    if (nuevas > 0) letrasPorCuadro.push(nuevas)
  }
  const totalLetras = letrasPorCuadro.reduce((a, b) => a + b, 0)
  const enRafaga = letrasPorCuadro.filter((x) => x >= 2).reduce((a, b) => a + b, 0)

  // La pantalla congelada: el hueco mas largo entre dos cuadros mientras se escribe.
  const ultimaTecla = teclas[n - 1]
  const huecos = []
  for (let i = 1; i < cuadros.length; i += 1) {
    if (cuadros[i][0] <= ultimaTecla + 2000) huecos.push(cuadros[i][0] - cuadros[i - 1][0])
  }
  const ultimaVisible = cuadros.find((cuadro) => cuadro[1] >= largoInicial + TECLAS)
  const delta = (nombre) => (metricasDespues[nombre] ?? 0) - (metricasAntes[nombre] ?? 0)
  const porTecla = (valores) =>
    Object.fromEntries(
      Object.entries(valores)
        .map(([nombre, veces]) => [nombre, r1(veces / n)])
        .sort((a, b) => b[1] - a[1]),
    )
  const componentes = porTecla(datos.componentes)
  const elementos = porTecla(datos.elementos)

  const resultado = {
    escenario: NOMBRE_ESCENARIO,
    modo,
    cpu: `${CPU}x`,
    url: BASE,
    formulario,
    cargaHastaModalMs: cargaMs,
    ...(aperturaLista === null
      ? {}
      : {
          aperturaListaMs: {
            primerCuadro: r1(aperturaLista.primerCuadro),
            completa: aperturaLista.completa === null ? null : r1(aperturaLista.completa),
          },
        }),
    teclasEnviadas: TECLAS,
    teclasRecibidas: n,
    retrasoPorTeclaMs: {
      mediana: r1(percentil(retrasos, 0.5)),
      p95: r1(percentil(retrasos, 0.95)),
      max: r1(Math.max(...retrasos)),
    },
    // Lo ideal es uno por tecla: cada letra en su propio cuadro.
    cuadrosConLetrasNuevas: letrasPorCuadro.length,
    maxLetrasDeGolpe: Math.max(...letrasPorCuadro),
    porcentajeDeLetrasEnRafaga: r1((100 * enRafaga) / Math.max(1, totalLetras)),
    pantallaCongeladaMs: r1(Math.max(...huecos)),
    ultimaLetraTrasSoltarMs: ultimaVisible ? r1(ultimaVisible[0] - ultimaTecla) : null,
    hiloPorTeclaMs: {
      total: r1((delta('TaskDuration') * 1000) / n),
      script: r1((delta('ScriptDuration') * 1000) / n),
      layout: r1((delta('LayoutDuration') * 1000) / n),
    },
    commitsDeReactPorTecla: r1(datos.commits / n),
    componentesPorTecla: r1(Object.values(componentes).reduce((a, b) => a + b, 0)),
    componentesQueSeRedibujan: componentes,
    ...(modo === 'desarrollo'
      ? {
          elementosPorTecla: r1(Object.values(elementos).reduce((a, b) => a + b, 0)),
          elementosPorDuenio: elementos,
        }
      : {}),
  }

  if (perfilCpu) {
    const porNodo = new Map(perfilCpu.nodes.map((nodo) => [nodo.id, nodo]))
    const propio = new Map()
    perfilCpu.samples.forEach((id, i) => {
      propio.set(id, (propio.get(id) ?? 0) + (perfilCpu.timeDeltas[i] ?? 0))
    })
    const porZona = {}
    const porFuncion = {}
    for (const [id, microsegundos] of propio) {
      const cuadro = porNodo.get(id).callFrame
      const z = zona(cuadro)
      porZona[z] = (porZona[z] ?? 0) + microsegundos
      const archivo = (cuadro.url || '').split('/').pop().split('?')[0]
      const clave = `${cuadro.functionName || '(anonima)'} @ ${archivo}:${cuadro.lineNumber + 1}`
      porFuncion[clave] = (porFuncion[clave] ?? 0) + microsegundos
    }
    resultado.cpuPorTeclaMs = Object.fromEntries(
      Object.entries(porZona)
        .filter(([z]) => z !== 'inactivo')
        .sort((a, b) => b[1] - a[1])
        .map(([z, microsegundos]) => [z, r1(microsegundos / 1000 / n)]),
    )
    resultado.funcionesMasCarasMsPorTecla = Object.entries(porFuncion)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([funcion, microsegundos]) => `${r1(microsegundos / 1000 / n)}  ${funcion}`)
  }

  console.log(JSON.stringify(resultado, null, 2))
  if (args.out) writeFileSync(args.out, JSON.stringify({ resultado, crudo: datos }, null, 2))
} finally {
  try {
    // Con tope: a veces Chrome corta la conexion antes de responder, la promesa no se cumple nunca
    // y Node sale con codigo 13, asi que medir.mjs descartaba una corrida que ya tenia resultado.
    if (ws?.readyState === WebSocket.OPEN)
      await Promise.race([enviar('Browser.close'), sleep(2000)])
  } catch {
    // Ya estaba cerrado.
  }
  ws?.close()
  chrome.kill()
  // Chrome suelta el perfil un instante despues de cerrar.
  await sleep(500)
  rmSync(perfilChrome, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
