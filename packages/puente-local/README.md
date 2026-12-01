# puente-local

Comparte datos entre las tres apps **sin backend**. Cada app corre en su propio puerto y el navegador aísla IndexedDB por origen (el puerto cuenta), así que no pueden verse entre sí. Este paquete lo resuelve con un puente:

- El dashboard (`:5173`) sirve `/puente.html`, una página sin interfaz que es la **única dueña** de la base `autoliquidables-compartido`.
- FormMaker (`:5174`) y el consumidor (`:5175`) la cargan en un `<iframe>` oculto y le hablan por `postMessage`.
- Funciona porque los tres puertos son el mismo _sitio_ (`localhost`): el navegador no particiona el almacenamiento del iframe. Verificado en Edge y Chrome (headless, 2026-11-30).

## Uso

```ts
import { crearCliente, esPuenteNoDisponible } from '@autoliquidables/puente-local'

const puente = crearCliente() // URL por defecto: http://localhost:5173/puente.html
await puente.publicarFormulario({
  codigoMunicipio: '05001',
  impuesto: 'industria_comercio',
  formulario,
})
const publicado = await puente.leerFormulario('05001', 'industria_comercio') // o null
```

Si el dashboard no está corriendo, cada operación rechaza con `PuenteNoDisponible` tras 2,5 s (y las siguientes fallan al instante durante 10 s). Quien llama decide el respaldo: FormMaker simula la subida y el consumidor usa el formulario de fábrica.

El dashboard monta el lado de la base:

```ts
import { iniciarAnfitrion } from '@autoliquidables/puente-local/anfitrion'

iniciarAnfitrion({ origenesPermitidos: ['http://localhost:5174', 'http://localhost:5175'] })
```

Solo se contesta a los orígenes de la lista; los demás mensajes se ignoran. `escucharCambios` avisa al dashboard (mismo origen que el puente) cuando algo se publicó o se envió.

## Qué guarda

| Almacén         | Clave                            | Contenido                                                   |
| --------------- | -------------------------------- | ----------------------------------------------------------- |
| `formularios`   | `${codigoMunicipio}:${impuesto}` | El `FormExport`, fecha y versión (sube en cada publicación) |
| `municipios`    | `daneCode`                       | Nombre, departamento y color; los escribe el dashboard      |
| `declaraciones` | `id`                             | Lo que envía el contribuyente                               |

## Comandos

```sh
pnpm --filter @autoliquidables/puente-local test        # el almacén, sobre un IndexedDB falso
pnpm --filter @autoliquidables/puente-local typecheck
```

El iframe y el `postMessage` reales no se prueban en Vitest: se prueban a mano en el navegador.
