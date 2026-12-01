# CLAUDE.md

Guía para Claude Code en esta app. Es la tercera del monorepo `Dashboard-Gestor-Pagos` (`apps/tax-filing-manager`, `apps/form-maker` y esta); la raíz y el puente están en el `README.md` de la raíz y en `packages/puente-local/README.md`.

## Qué es

**front-autoliquidable** es el consumidor de FormMaker: la pantalla donde el contribuyente declara el **ICA** (impuesto de industria y comercio). React 19 + TypeScript + Vite + Tailwind v4. **No hace una sola pantalla a mano**: carga el JSON que FormMaker publica para el municipio y lo ejecuta (ver "ICA — la declaración dirigida por el JSON").

Viene de `GestorPagosWeb/FrontAutoliquidable` (otro repositorio, de otra organización) y entró al monorepo el 2026-11-30 como **copia limpia**: sin su historial, sin las APIs de backend y **sin RIT**. Para la presentación el sistema entero corre **sin backend**: nada sale del navegador.

## Comandos

El gestor de paquetes es **pnpm** (la versión la fija `devEngines` en la raíz del monorepo). Los scripts de instalación aprobados (`@tailwindcss/oxide`, `esbuild`) viven en el `pnpm-workspace.yaml` de la raíz.

```bash
pnpm dev        # servidor de desarrollo en localhost:5175 (puerto fijo)
pnpm build      # tsc -b + bundle de Vite
pnpm lint       # ESLint (con las reglas de capas) + chequeo de Prettier
pnpm lint:fix   # ESLint --fix + Prettier --write
pnpm format     # Prettier --write
pnpm preview    # sirve el build en el mismo puerto
pnpm verify     # contrato + arnés del motor (ver "El arnés")
```

Desde la raíz: `pnpm dev:autoliquidable` solo esta app, `pnpm dev` las tres.

**ESLint + Prettier con la configuración de la raíz** (`eslint.config.js`, `.prettierrc.json`): 2 espacios, comillas simples, sin punto y coma, 100 columnas. La app venía de Biome y se pasó al estándar el 2026-11-30 en dos commits: la configuración y uno solo de formato. No hay orden automático de clases de Tailwind: el orden es manual.

Dos reglas de `react-hooks` 7 (`set-state-in-effect` y `refs`) y `no-non-null-assertion` están en **aviso**, no en error, solo para esta app: señalan efectos y refs escritos antes de que existieran (`useIcaDeclaracion`, `useEntity`, `useDataListMun`, `SearchSelect`, `ThemeProvider`, `useIsMobile`). Son deuda conocida para revisar una por una, no ruido para silenciar. Biome también avisaba de accesibilidad en los íconos SVG y de índices como `key`; ESLint no trae esas reglas y no se agregó `jsx-a11y`.

No hay suite de tests y no la va a haber. Lo que hay es `pnpm verify`, un arnés versionado del motor (ver abajo). No es un test runner: es lo que permite re-comprobar el motor cuando cambia el JSON.

## Alias

```
@/            → src/
@app/*        → src/app/*
@processes/*  → src/processes/*
@pages/*      → src/pages/*
@widgets/*    → src/widgets/*
@features/*   → src/features/*
@entities/*   → src/entities/*
@shared/*     → src/shared/*
```

**Entre capas se importa siempre con el alias de la capa, nunca con `@/`**: las reglas de ESLint lo prohíben. **Dentro de un mismo slice, con ruta relativa**, no con el alias completo (`@entities/catalog/...` desde dentro de `entities/catalog` cuenta como violación). Es lo que deja distinguir "este archivo se mete en una capa prohibida" de "este archivo nombra su propio slice por su ruta completa"; la solución es siempre una ruta relativa, nunca una excepción.

## Variables de entorno

```
VITE_PUENTE_URL   # URL de puente.html del dashboard (por defecto http://localhost:5173/puente.html)
```

Es la única. El código del municipio llega por la URL: `?c=<código DANE>` (hoy en texto plano; se espera cifrarlo).

## Arquitectura — Feature-Sliced Design

`src/` tiene capas FSD, y una capa solo importa de las **estrictamente de abajo**:

```
app         →  arranque: composición de providers, router, estilos globales
pages       →  pantallas completas (ICA, no encontrado)
processes   →  flujos de varios pasos (la declaración de ICA)
widgets     →  bloques compuestos autónomos
features    →  (vacía: la dejó RIT; el lint la conserva para cuando haya una)
entities    →  modelo del dominio (la forma de los datos y lo atado a ella)
shared      →  sin negocio: UI, hooks y libs genéricos, el cliente del puente, config
```

**El orden se aparta del FSD clásico en un punto, a propósito: `pages` va encima de `processes`.** El hook `useIcaDeclaracion` es una máquina de estados interna de una sola página, no un flujo que cruce rutas.

### La regla se hace cumplir

El `eslint.config.js` de la raíz tiene un bloque por capa (`src/pages/**`, `processes`, `widgets`, `features`, `entities`, `shared`) con `no-restricted-imports` en `error` contra los alias de cada capa de arriba, y un permiso extra para que `entities/catalog` lea `@entities/municipality`. `pnpm lint` falla ante una violación.

Si algún día se toca: los `group` son estilo gitignore y un solo `*` no cruza `/` (`@pages/*` no cubre `@pages/ica/x`); todos los patrones usan `**`.

`entities/catalog/**` tiene un permiso aparte: `useDataListMun` necesita el `codigo` del municipio activo. Es la **única** referencia de una entidad a otra, y es la que el propio FSD tolera (un id de otra entidad). **No agregar otra** para callar una violación real: mover el código.

### Qué vive dónde

- **`app/`** — `App.tsx`, `main.tsx`, `router/Routes.tsx` (compone los providers por ruta), estilos, los `.d.ts` (`vite-env.d.ts` declara `VITE_PUENTE_URL`).
- **`pages/ica/`** — `ICAForm.tsx` (compone `WizardShell` + `schema-form`, manejado por `processes/ica-declaracion`), `IcaPageShell`, `IcaNotice` e `IcaFormOrigin` (dice si el formulario es el publicado o el de ejemplo). **La pantalla no sabe qué campos existen**: lo dice el JSON. `pages/not-found/` — `NotFound` + `isInvalidAccess`.
- **`processes/ica-declaracion/`** — `useIcaDeclaracion` (el puente entre el motor y la pantalla: trae el JSON, guarda las respuestas, valida cada paso, envía) y `catalogResolver` (los ocho nombres de catálogo que declara el JSON → opciones reales). Vive aquí y no en `entities/declaracion-ica/` porque adaptar los DTO nombra `@entities/location`, `activity` y `document-type`, y una entidad no importa a otra.
- **`widgets/`** — `wizard-shell/` (la carcasa: fondo, `Header`, stepper, pie), `schema-form/` (el renderer de cualquier JSON del contrato; **nada aquí puede nombrar ICA**) y `page-shell/` (`Banner`, `Title`, `SkeletonLayout`).
- **`entities/`** — `municipality/` (provider y hook, `EntityServices`, la semilla de municipios), `catalog/` (provider y hook, `DataListMunServices` y `api/seeds/`), `activity/`, `location/`, `document-type/` (solo tipos) y `declaracion-ica/` (la mitad específica de ICA: servicios del formulario y la declaración, `DeclaracionIcaE`, la coerción de tipos, las tablas de contexto y los mocks).
- **`shared/`** — `ui/` (`base/` solo con `Button`, `feedback/`, `navigation/stepper`, `overlays/`, `wizard-actions/`), `providers/theme` y `providers/dialog` (viven aquí y no en `app/` porque `Header` y `Footer` llaman a `useThemeContext`; `app/router` hace la **composición**), `lib/` (`inputClasses`, `useIsMobile`, y `form-runtime/`, el motor), `api/` (`ApiResponse` y `puente`), `config/` (`FormDialogs`), `icons/` y `types/` (`ThemePalette` más **todo el contrato de FormMaker**).

### Una definición por tipo

Antes de declarar un tipo, mirar si ya existe en `entities/*/model/`, `shared/types/` o en quien lo posee, en vez de escribir una copia local con la misma forma.

### Jerarquía de rutas y contextos

`app/router/Routes.tsx`: `/` → `/ICA`; `ICA` anida `ThemeProvider → EntityProvider → DataListsMunProvider → DialogProvider → Suspense → ICAForm` (la página va detrás de `React.lazy`: el motor y `zod` no pesan en el chunk inicial); `/*` → `NotFound`.

- `EntityProvider` resuelve el municipio por `?c=` (`useState` + efecto manual). Expone `data`, `status`, `loading`, `error`, `codigo`, `run`, `refetch`, y le pone el color a `ThemeProvider`.
- `DataListsMunProvider` carga departamentos, ciudades, tipos de documento y actividades **cuando el municipio ya resolvió**; las actividades se cachean por código.
- `DialogProvider` expone `showDialog`/`hiddenDialog` para el diálogo de éxito o error del envío.

No hay TanStack Query ni un `ErrorBoundary` global: solo primitivas de React. **`zod` se usa en runtime** porque el contrato lo obliga: el JSON entrega sus reglas como texto de Zod y el consumidor las hidrata con `new Function("z", ...)`.

## Sin backend: el puente y las semillas

Todo lo que antes pedía un backend ahora sale de dos lugares. Cambiarlos no toca hooks ni pantallas: los servicios conservan la forma de respuesta del API (`ApiResponse` con `success`/`result`/`message`).

**1. El puente** (`packages/puente-local`, cliente en `shared/api/puente.ts`). Cada app corre en su puerto y el navegador aísla IndexedDB por origen (el puerto cuenta), así que no se ven entre sí. El dashboard (`:5173`) sirve `/puente.html`, que es la única dueña de la base `autoliquidables-compartido`, y esta app le habla por un `<iframe>` oculto y `postMessage`. Funciona porque los tres puertos son el mismo _sitio_ (`localhost`).

| Servicio                                              | Qué pide al puente                                                               | Respaldo si el puente no responde (`PuenteNoDisponible`)                                |
| ----------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `entities/municipality/api/EntityServices`            | `leerMunicipio(código)` (los activos del dashboard, con su color)                | `municipios.seed.ts`: Villeta, Ricaurte y Garzón, con el mismo DANE y color             |
| `entities/declaracion-ica/api/FormSchemaServices`     | `leerFormulario(código, 'industria_comercio')` (lo último que FormMaker publicó) | el ICA de fábrica (`formSchema.mock.json`); la pantalla lo avisa                        |
| `entities/declaracion-ica/api/DeclaracionIcaServices` | `guardarDeclaracion(...)` (almacén `declaraciones` del dashboard)                | **ninguno**: responde `success: false` con el motivo. No finge un envío que se perdería |

**Recargar la página basta para ver una publicación nueva**: no hay suscripción, el JSON se lee al montar. Un formulario publicado que no tiene la forma mínima (`formSchema.steps` y `projectMeta`) se descarta con un `console.error` y se usa el de ejemplo.

**2. Las semillas** (`entities/catalog/api/seeds/`, sin puente): 33 departamentos y 40 ciudades con códigos DANE (la capital de cada departamento más Villeta, Ricaurte, Garzón y algunas cercanas), 5 tipos de documento y las 450 actividades CIIU (`actividades.json`, en su propio chunk por `import()` dinámico). Las mismas actividades para todos los municipios.

**Los ids `1` (cédula) y `2` (NIT) de los tipos de documento son contrato con el JSON** (`tipo_documento === "2"` decide el dígito de verificación): no se reordenan.

El puente es **solo para la demo**. El día que exista un backend, se cambia el cuerpo de estos tres servicios y de las funciones de `DataListMunServices`; nada más.

## ICA — la declaración dirigida por el JSON

`pages/ica/` **no** es un formulario escrito a mano. Recibe el JSON que **FormMaker** (`apps/form-maker`, en este mismo monorepo) exporta y lo _ejecuta_: dibuja los pasos y campos que declara, corre los cálculos encadenados, valida por pantalla, arma el payload `DeclaracionIcaE` y lo envía.

**La regla de cada línea: el consumidor no puede saber nada de ICA que no venga en el JSON.** Un nombre de campo, una fórmula o una validación escritos a mano es un error, no un atajo: es exactamente lo que ya se revirtió una vez (`0e2fd78`, el motor `SchemaForm` que vivía en `shared/forms/`). Lo único que se escribe a mano es _cómo se interpreta el contrato_, nunca _qué dice el contrato_.

Antes esta app tenía además RIT (tres trámites de JSX a mano); salió del monorepo el 2026-11-30. Si RIT vuelve, el camino es el mismo que ICA: un JSON de FormMaker, no JSX.

### Dónde vive cada pieza

```
shared/types/formSchema.ts        EL contrato: calco de form-maker/src/types/exportForm.ts
shared/types/{catalog,fieldConcept,fieldDate,formRuntime,fieldScript,maxDates,groupCheck,
              scriptRuntime,valores,richText,setup}.ts
                                  los otros tipos que el motor nombra, calcados del mismo origen

shared/lib/form-runtime/          el motor: 23 librerias portadas del simulador de FormMaker.
                                  React-free, sin store, y sin nada de industria y comercio adentro.
                                  Ejecuta CUALQUIER JSON del contrato.

entities/declaracion-ica/         lo especifico del dominio ICA
  api/FormSchemaServices.ts         el formulario: publicado por el puente o el de ejemplo
  api/DeclaracionIcaServices.ts     el envio: lo guarda en el puente
  api/*.mock.ts                     lo que no sale de ningun lado (catalogos del JSON, tablas)
  model/DeclaracionIcaE.ts          el tipo del payload
  model/payloadSchema.ts            el arbol del contrato del backend + la coercion de tipos
  model/contextTables.ts            fechas limite + UVT/SMMLV → RuntimeContext

widgets/schema-form/              el renderer: pasos, filas, campos, grupo repetible y modal
                                  introductorio. Generico sobre el contrato.

processes/ica-declaracion/        el flujo: useIcaDeclaracion (puente motor ↔ pantalla) y el
                                  resolutor de catalogos

pages/ica/                        compone WizardShell + schema-form, manejado por el proceso
```

**`widgets/schema-form/` no puede nombrar ICA. Ni un tipo, ni una prop, ni un `if`.** Recibe un modelo ya construido y lo dibuja. Si al escribir algo aquí aparece la tentación de un caso especial "porque ICA necesita X", ese X pertenece al contrato (y hay que pedirlo en FormMaker) o a `entities/declaracion-ica`, nunca al renderer.

**El motor va en `shared/lib/` y no en `entities/`** por la misma razón: no sabe qué es una declaración de ICA. El mismo motor va a correr retención y autorretención sin cambios.

### El contrato, en una pantalla

Raíz: `projectMeta` · `setupConfig` · `formSchema`.

- `setupConfig.introModal.steps` — pasos previos que se responden **antes** del formulario (año gravable, período, tipo de declaración). Para el motor son campos como cualquier otro: `buildRuntimeModel` los mete en el mismo índice, y por eso `periodo_anio` está disponible para los scripts de sanción e intereses sin cablear nada. `model.introSteps` los expone aparte solo para que la UI los dibuje en un modal.
- `formSchema.steps[].rows[].fields[]` — cada campo con `colStart`/`colSpan` sobre `gridBaseColumns`, `styles` ya resueltos a CSS plano, `validations.zodSchema` (un **string** de Zod), `logic.script` (ya **compilado** a JS), `logic.rules`, `dataSource`, `visibleWhen`/`enableWhen`, `apiBinding`.
- `formSchema.steps[].groups[]` — grupos repetibles con `min`/`max`, `arrayPath`, su propio `zodSchema` de array y sus `checks` (comprobaciones que abarcan el grupo entero).
- `formSchema.prelude` — código compartido por todos los scripts, enviado una sola vez.

Precedencias que hay que respetar al pie: **`visibleWhen` → `alwaysDisabled` → `enableWhen`**. Un campo oculto no se dibuja **ni se valida** (su `zodSchema` viaja igual, sin debilitar: cuando el campo sí es visible el requerimiento es real).

**`eval` no es un atajo, es el contrato.** Los `zodSchema` llegan como strings y el `compiled` de los scripts como cuerpo de función: no hay otra forma de ejecutarlos que `new Function`. Quien pueda entregar el JSON tiene ejecución de código en el consumidor — es una decisión coordinada entre los dos lados, que construye el mismo equipo, no un descuido.

### Por qué ICA no usa react-hook-form

Porque lo difícil no es la capa de estado sino el runtime, y una **bolsa de valores plana** hace mucho más fácil lo que sí es difícil: que un script escriba de vuelta sobre un campo, y que cada repetición de un grupo tenga su propio ámbito (dentro de una actividad `{{campo}}` es el escalar de _esa_ fila; desde la raíz el mismo nombre es la columna entera como array).

react-hook-form ni siquiera está instalado ya: salió con RIT. Los campos de `widgets/schema-form/ui/` los maneja el runtime, y la carcasa visual (`widgets/wizard-shell/`) no sabe qué fuente de estado hay detrás.

### Dos trampas de tipos que ya costaron sangre

1. **Los ids de catálogo van como TEXTO, siempre.** Los endpoints devuelven `number`. Las _condiciones_ toleran la diferencia (`looseEquals` normaliza los dos lados), pero la _validación_ no: `coerceValue` no convierte a texto para `select`/`search_select`/`toggle_group`/`radio_group`, así que un id numérico llega crudo a `z.string()` y **reprueba un campo que el contribuyente llenó bien y no tiene forma de corregir**. La conversión va en el adaptador (`processes/ica-declaracion/catalogResolver.ts`), nunca en el control.

2. **Y a la salida, al revés.** El formulario guarda los ids como texto y el contrato del backend declara esas hojas como `number`, así que el payload que arma el motor manda `"2"` donde se espera `2` y System.Text.Json rechazaría la declaración entera. `coerceIcaPayload` (`entities/declaracion-ica/model/payloadSchema.ts`) convierte cada hoja al tipo que declara el contrato. Un valor que no se puede convertir se devuelve **tal cual**, nunca como 0 ni como NaN: que el backend lo rechace es preferible a mandar un número inventado en una declaración tributaria.

### El input numérico no puede ser `type="number"`

Por spec de HTML su valor debe ser un float válido donde el punto es el separador **decimal**: ahí `"1.000"` vale uno y `"1.000,5"` es inválido y deja el campo en blanco. `NumberInput` es `type="text"` + `inputMode="decimal"` + filtro propio. Y **el texto formateado nunca sale del input**: al estado va siempre un `number`. Un `"1.000"` filtrado hasta el payload sería un error de tres órdenes de magnitud, en silencio, en una declaración tributaria.

El redondeo (al millar), los decimales y el recorte de signo corren **al salir del campo**, no mientras se escribe: redondeando en cada tecla, 499 pasaría a 0 apenas se escribe el 4.

### Datos que no salen del puente ni de una semilla de ubicaciones

Cada uno en su archivo. Son datos de ejemplo y se dicen como tales.

| Dato                                       | Dónde                       | Qué pasa sin él                                                                                                                                                                                                                                                                |
| ------------------------------------------ | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `TARIFA_POR_MIL_MOCK`                      | `api/catalogos.mock.ts`     | **El impuesto de cada actividad da 0, y como toda la cadena cuelga de ahí, del renglón 17 al 40 dan cero.** Es un solo número para todas las actividades a propósito: una tabla inventada se leería como datos reales.                                                         |
| Los cuatro catálogos del JSON              | `api/catalogos.mock.ts`     | `tipos_persona`, `periodos_anuales`, `tipos_declaracion` y `tipos_sancion` quedan sin opciones. Ojo con `tipos_persona`: FormMaker anota que el endpoint real sería `ListaTipoPersonaNoConvencional` (consorcio / patrimonio autónomo), que **no** es natural contra jurídica. |
| Fechas máximas de presentación y UVT/SMMLV | `api/contextTables.mock.ts` | La sanción por extemporaneidad (renglón 31) y los intereses de mora (37) no se autoliquidan. El diseño **falla abierto**: sin tabla no hay mora, y el campo queda escribible a mano en vez de mostrar un 0 bloqueado que parece un cálculo ya hecho.                           |
| El ICA de fábrica                          | `api/formSchema.mock.json`  | Es el respaldo cuando nada se publicó. **También lo importa `pnpm verify`**: no moverlo ni borrarlo.                                                                                                                                                                           |

**Los ids de catálogo son contrato compartido y el JSON tiene tres escritos a mano**: `tipo_sancion === "1"` decide si la sanción se autoliquida, `tipo_sancion === "4"` revela la descripción, y `tipo_documento === "2"` es NIT. Si un catálogo se reordena, esas reglas se rompen **en silencio**.

### El arnés (`pnpm verify`)

No hay suite de tests y no la va a haber. Lo que sí hay es un arnés versionado, que es el mismo patrón que usa FormMaker:

```bash
pnpm verify   # tsc -p scripts/tsconfig.json  +  tsx scripts/verifyRuntime.ts
```

- `scripts/checkContract.ts` no corre: su único trabajo es **compilar**. Comprueba que el tipo calcado del contrato acepta el JSON real. Si falla, el emisor y este consumidor ya se separaron.
- `scripts/verifyRuntime.ts` ejecuta el JSON de ejemplo contra el motor y afirma 88 comprobaciones: la base gravable, el impuesto por actividad, la suma de la columna del grupo, la cadena 33/34 → 35 → 38 con saldo a cargo y a favor, el dígito de verificación por regla (también con el NIT escrito con puntos), el check del grupo, `visibleWhen`, `zodSchemaWhen`, los adaptadores de catálogo, la coerción del payload, `projectMeta.requires`, y sobre un formulario mínimo armado ahí mismo: fechas con formato y rango, conceptos, rutas reservadas y pasos ocultos.

**Correrlo después de tocar el motor, el contrato o los adaptadores.** Los importes de los escenarios son múltiplos de 1000 a propósito: todos los renglones de plata declaran `rounding`, que aproxima al millar, así que con importes redondos el resultado esperado se puede escribir a mano.

**`formSchema.mock.json` es el ICA de fábrica del maketador**, regenerado el 2026-11-30 con `buildIcaExport()` de `apps/form-maker/tests/helpers/runtimeHarness.ts`. Para volver a sincronizar: exportarlo de nuevo, reemplazar el mock, `pnpm verify`.

### `projectMeta.requires`: lo que el formulario pide saber hacer

El emisor declara en `projectMeta.requires` cada palabra del contrato que el formulario usa (`type:date`, `field.prefix`, `helper:uvt`, `catalog:actividades`…). `shared/lib/form-runtime/formRequires` tiene la lista de las que este consumidor cumple y `useIcaDeclaracion` **rechaza el formulario** si pide una que no está (pantalla de error y las palabras en la consola). Ejecutarlo a medias haría declarar al contribuyente algo distinto de lo que el municipio armó, sin aviso.

- **Una palabra se agrega a `formRequires.constants.ts` solo después de que el motor o el renderer la cumplan de verdad.** Agregarla para "destrabar" un JSON es exactamente el desfase silencioso que esto existe para evitar.
- Los `catalog:*` no están en esa lista: los conoce el resolutor, y `CATALOGOS_SOPORTADOS` (`processes/ica-declaracion/catalogResolver.ts`) tiene que crecer junto con su `switch`.
- Un JSON sin `requires` (exportado antes de que existiera) pasa.

### Al día con el maketador (2026-11-30)

Portado del simulador: `date` (fecha, rango `{desde, hasta}`, con hora, y `dateFormat`, que solo se aplica al armar el payload: por dentro es siempre AAAA-MM-DD), `tel` y `email` (el patrón ya viene en el `zodSchema`; el `type` trae el teclado del celular), `datalist` (sugiere, no restringe), prefijo y sufijo de los numéricos (dentro de la caja, nunca en el valor, y dichos en la etiqueta al lector), `placeholder`, `field.tooltip` (`ui/FieldTooltip`, también junto a una etiqueta externa), pasos ocultos (`step.hidden`: no se navegan, calculan y viajan), conceptos tributarios (`apiBinding.kind: 'concept'`, lista `conceptos` al final del payload, solo si el formulario declara alguno), la defensa contra `__proto__`/`constructor`/`prototype` en las rutas del payload, `dvNit` con el NIT escrito con puntos y el redondeo simétrico de negativos en `round`.

También del simulador: los calculados y los bloqueados van `readOnly` (se enfocan y el lector llega a su valor) y no `disabled`; ids únicos por repetición del grupo (`campo-<nombre>-<n>`); el error ligado al control con `aria-invalid`/`aria-describedby`; "(obligatorio)" en palabras; los grupos de opciones nombrados con `aria-labelledby` y los chips con `aria-pressed`.

**Falta portar** (vive en el simulador del maketador, `Simulador (FormSimulator)` de su `docs/Decisiones.md`): el resto de la accesibilidad (el modal de entrada como diálogo con el formulario detrás `inert`, el foco al primer error y al título del paso nuevo con una línea de estado, el `search_select` como modal con retorno del foco) y las reglas de celular (filas apiladas bajo 40rem, inputs de 16 px y opciones de 44 px con dedo, barra Anterior/Siguiente pegada abajo, Enter que salta al siguiente campo, la lista de búsqueda a pantalla completa en `dvh`, el botón Atrás de Android que cierra primero la capa abierta).

### Lo que el contrato define y este JSON no ejercita

Implementado pero sin probar contra datos reales: `checkbox`, `checkbox_group`, `textarea`, `file`, `rich_text`, `prelude`, `options` locales, `row.styles`, `date`, `datalist`, `field.tooltip`, `placeholder`, los conceptos y los pasos ocultos (estos cinco últimos sí pasan por el arnés con un formulario mínimo).

### El bundle

`/ICA` se carga con `lazy` + `Suspense` (`app/router/Routes.tsx`): el motor, `zod`, el renderer y el proceso viajan en el chunk de ICA (~340 kB) y no en el inicial (~246 kB). Salen en chunks aparte, por `import()` dinámico: el ICA de fábrica (~50 kB) y las 450 actividades (~54 kB).

## Restricciones

- `noUnusedLocals` y `noUnusedParameters` están activos: el build falla ante una declaración sin uso.
- Tailwind CSS v4 (no v3): no hay `tailwind.config.js`; la configuración vive en el CSS con `@theme`.
- El municipio llega por `?c=<código DANE>`; se espera cifrarlo, así que no escribirlo a mano en URLs.
- **Entre capas, el alias de la capa; dentro de un slice, ruta relativa.** El lint lo hace cumplir.
- **Nada de ICA se escribe fuera de su JSON**: ni un nombre de campo, ni una fórmula, ni un paso.
- **`shared/types/formSchema.ts` es un calco, no una redacción.** Se copia de `apps/form-maker/src/types/exportForm.ts`; cuando el emisor cambia, se vuelve a copiar. Reescribirlo a mano es como las dos definiciones se separan sin que nada avise.
- **Una palabra se agrega a `formRequires.constants.ts` solo cuando el motor o el renderer la cumplen de verdad** (ver arriba).
- **Los datos compartidos pasan por `@autoliquidables/puente-local`**, nunca por `localStorage` ni por un `fetch` a otra app. El cliente vive en `shared/api/puente.ts`.
- **Faltan portar del simulador** la accesibilidad restante y las reglas de celular (ver "Al día con el maketador").
