# CLAUDE.md

Guía para Claude Code en esta app. Es la tercera del monorepo `Dashboard-Gestor-Pagos` (`apps/tax-filing-manager`, `apps/form-maker` y esta); la raíz y el puente están en el `README.md` de la raíz y en `packages/puente-local/README.md`.

## Qué es

**taxpayer-portal** es el consumidor de FormMaker: la pantalla donde el contribuyente declara el **ICA** (impuesto de industria y comercio). React 19 + TypeScript + Vite + Tailwind v4. **No hace una sola pantalla a mano**: carga el JSON que FormMaker publica para el municipio y lo ejecuta (ver "ICA — la declaración dirigida por el JSON").

Viene de `GestorPagosWeb/FrontAutoliquidable` (otro repositorio, de otra organización) y entró al monorepo el 2026-11-30 como **copia limpia**: sin su historial, sin las APIs de backend y **sin RIT**. Para la presentación el sistema entero corre **sin backend**: nada sale del navegador.

## Comandos

El gestor de paquetes es **pnpm** (la versión la fija `devEngines` en la raíz del monorepo). Los scripts de instalación aprobados (`@tailwindcss/oxide`, `esbuild`) viven en el `pnpm-workspace.yaml` de la raíz.

```bash
pnpm dev        # servidor de desarrollo en localhost:5175 (puerto fijo)
pnpm build      # tsc -b + bundle de Vite
pnpm lint       # ESLint + chequeo de Prettier
pnpm lint:fix   # ESLint --fix + Prettier --write
pnpm format     # Prettier --write
pnpm preview    # sirve el build en el mismo puerto
pnpm verify     # contrato + arnés del motor (ver "El arnés")
```

Desde la raíz: `pnpm dev:portal` solo esta app, `pnpm dev` las tres.

**ESLint + Prettier con la configuración de la raíz** (`eslint.config.js`, `.prettierrc.json`): 2 espacios, comillas simples, sin punto y coma, 100 columnas. La app venía de Biome y se pasó al estándar el 2026-11-30 en dos commits: la configuración y uno solo de formato. No hay orden automático de clases de Tailwind: el orden es manual.

Las reglas de `react-hooks` 7 (`set-state-in-effect`, `refs`) y `no-non-null-assertion` están en **error**, igual que en las otras dos apps (la app las tuvo en aviso hasta el 2026-12-01). Dos efectos conservan un `eslint-disable-next-line react-hooks/set-state-in-effect` con su motivo: el de `useEntity` y el de `useDataListMun`, que cargan al montar y cuyo `run()` marca "cargando" antes de pedir los datos. Biome también avisaba de accesibilidad en los íconos SVG y de índices como `key`; ESLint no trae esas reglas y no se agregó `jsx-a11y`.

No hay suite de tests y no la va a haber. Lo que hay es `pnpm verify`, un arnés versionado del motor (ver abajo). No es un test runner: es lo que permite re-comprobar el motor cuando cambia el JSON.

## Imports

**Rutas relativas, sin alias**: ni `tsconfig.app.json` ni `vite.config.ts` declaran alias, igual que en `tax-filing-manager` y `form-maker`. Cómo se importa:

- Un componente se importa **por su carpeta** (`'../Button'`), que tiene un `index.ts`.
- **Entre niveles** de `components/` se pasa por el `index.ts` del nivel (`'../../atoms'`). **Dentro de un mismo nivel**, por la carpeta del componente, nunca por el índice del nivel (cerraría un ciclo).
- **Sin imports hacia arriba**: un átomo no importa moléculas, una molécula no importa templates ni organismos, y así.
- `hooks/`, `constants/` y `types/` tienen su `index.ts`; las carpetas de `lib/` y los hooks pesados se importan por su carpeta (ver "El bundle").

Nada de esto lo hace cumplir ESLint: es convención, como en las otras dos apps.

## Variables de entorno

```
VITE_PUENTE_URL   # URL de puente.html del dashboard (por defecto http://localhost:5173/puente.html)
```

Es la única. El código del municipio llega por la URL: `?c=<código DANE>` (hoy en texto plano; se espera cifrarlo).

## Arquitectura — atomic design

La misma forma que `apps/tax-filing-manager` y `apps/form-maker`. La app venía en Feature-Sliced Design y se pasó a atomic design el 2026-12-01, sin cambiar comportamiento.

```
main.tsx  App.tsx  routes.tsx  index.css   arranque; routes.tsx compone los providers por ruta
components/
  icons/        los SVG
  atoms/        piezas mínimas, sin otros componentes: Button, Loader, Dialog, Banner, Title, Header...
  molecules/    combinan átomos: Footer, StepperBar, Skeletons, RouteFallback
  organisms/    secciones completas: ica/ (IcaFormOrigin, IcaNotice) y schema-form/ (el renderer del JSON)
  templates/    la carcasa de una pantalla: WizardShell, SkeletonLayout, IcaPageShell, IcaWizard
pages/          ICAForm y NotFound (una por ruta)
providers/      theme, dialog, municipality, catalog (contexto + provider + hook); schemaForm (contexto + hook)
hooks/          useIcaDeclaracion, useWizardFocus, useIsMobile, useSearchSelect
services/       lo que antes pedía un backend: puente, municipio, catálogos, formulario, declaración
data/           semillas y mocks: lo que no sale del puente
lib/            form-runtime (el motor), catalogResolver, payloadSchema, contextTables
constants/      types/   lo que usan dos o más módulos (types/ trae todo el contrato de FormMaker)
```

Cada componente tiene **su carpeta**: `X/X.tsx`, y solo si hacen falta `X.types.ts`, `X.constants.ts` y `X.utils.ts`, más `X/index.ts` con `export { default } from './X'`. Un `X.types.ts` o `X.constants.ts` es privado de su carpeta: cuando algo de afuera lo importa, sube entero a `types/` o `constants/` (por eso `WizardStepLabel` vive en `types/wizard.ts`).

### Qué vive dónde

- **`components/atoms`** — `Button`, `Loader`, `Skeleton`, `Dialog`, `ErrorMessage`, `Banner`, `Title`, `Header`, `StepPointer`, `TitleStep`, y los controles del formulario: `AffixFrame`, `DatalistInput`, `DateInput`, `NumberInput`, `RichTextView` y `SearchSelectOption` (una fila de la lista de `SearchSelect`).
- **`components/molecules`** — `Footer`, `StepperBar`, `RouteFallback`, `Skeletons` (siete variantes en una carpeta) y los controles compuestos `DateRangeInput`, `FieldTooltip`, `SearchSelect` y su lista, `SearchSelectList`.
- **`components/organisms`** — `schema-form/` (`SchemaForm`, `SchemaStep`, `SchemaRowsGrid`, `SchemaRow`, `SchemaField`, `SchemaFieldLabel`, `SchemaFieldControl`, `SchemaGroupBand`, `SchemaIntroModal`: el renderer de cualquier JSON del contrato; **nada aquí puede nombrar ICA**) e `ica/` (`IcaFormOrigin` dice si el formulario es el publicado o el de ejemplo; `IcaNotice`; `IcaPageHeader`, el título y el banner de la página).
- **`components/templates`** — `WizardShell` (la carcasa: fondo, `Header`, stepper, pie), `SkeletonLayout`, `IcaPageShell` e `IcaWizard` (la pantalla del ICA ya cargada, con `memo`; no va en el índice de templates porque arrastra el renderer: se importa por carpeta).
- **`pages/`** — `ICAForm` (compone `WizardShell` + `schema-form`, manejado por `useIcaDeclaracion`) y `NotFound` (+ `NotFound.utils.ts`, que dice si el acceso es inválido). **La pantalla no sabe qué campos existen**: lo dice el JSON.
- **`providers/`** — `theme` y `dialog` (los llaman `Header`, `Footer` y los hooks), `municipality` (`EntityProvider`, `useEntity`) y `catalog` (`DataListsMunProvider`, `useDataListMun`) y `schemaForm` (la api del formulario para el renderer; la provee `ICAForm`). `routes.tsx` hace la **composición**.
- **`hooks/`** — `useIcaDeclaracion` (el puente entre el motor y la pantalla: trae el JSON, guarda las respuestas, valida cada paso, envía), `useWizardFocus` (el foco y la línea de estado al navegar el wizard, genérico), `useIsMobile` y `useSearchSelect`.
- **`services/`** — `puente` (el cliente), `municipality`, `catalog`, `formSchema` y `declaracionIca`: la forma de respuesta del API (`ApiResponse`) sobre el puente y las semillas.
- **`data/`** — `municipios.seed.ts`, `seeds/` (departamentos, ciudades, tipos de documento y actividades), `catalogos.mock.ts`, `contextTables.mock.ts` y el ICA de fábrica (`formSchema.mock.json`).
- **`lib/`** — `form-runtime/` (el motor), `catalogResolver` (los once nombres de catálogo que declara el JSON → opciones reales), `payloadSchema` (el árbol del contrato del backend y la coerción de tipos) y `contextTables` (fechas límite + UVT/SMMLV → `RuntimeContext`).
- **`types/`** — `ThemePalette`, los modelos del dominio (`Activity`, `DocumentDto`, `CityDto`, `DepartmentDto`, `DataEntity`, `DeclaracionIcaE`), `ApiResponse` y **todo el contrato de FormMaker**. **`constants/`** — `formDialogs` e `inputClasses`.

### Una definición por tipo

Antes de declarar un tipo, mirar si ya existe en `types/` o en quien lo posee, en vez de escribir una copia local con la misma forma.

### Jerarquía de rutas y contextos

`routes.tsx`: `/` → `/ICA`; `ICA` anida `ThemeProvider → EntityProvider → DataListsMunProvider → DialogProvider → Suspense → ICAForm` (la página va detrás de `React.lazy`: el motor y `zod` no pesan en el chunk inicial); `/*` → `NotFound`.

- `EntityProvider` resuelve el municipio por `?c=` (`useState` + efecto manual). Expone `data`, `status`, `loading`, `error`, `codigo`, `run`, `refetch`, y le pone el color a `ThemeProvider`.
- `DataListsMunProvider` carga departamentos, ciudades, tipos de documento y actividades **cuando el municipio ya resolvió**; las actividades se cachean por código.
- `DialogProvider` expone `showDialog`/`hiddenDialog` para el diálogo de éxito o error del envío.

No hay TanStack Query ni un `ErrorBoundary` global: solo primitivas de React. **`zod` se usa en runtime** porque el contrato lo obliga: el JSON entrega sus reglas como texto de Zod y el consumidor las hidrata con `new Function("z", ...)`.

## Sin backend: el puente y las semillas

Todo lo que antes pedía un backend ahora sale de dos lugares. Cambiarlos no toca hooks ni pantallas: los servicios conservan la forma de respuesta del API (`ApiResponse` con `success`/`result`/`message`).

**1. El puente** (`packages/puente-local`, cliente en `services/puente.ts`). Cada app corre en su puerto y el navegador aísla IndexedDB por origen (el puerto cuenta), así que no se ven entre sí. El dashboard (`:5173`) sirve `/puente.html`, que es la única dueña de la base `autoliquidables-compartido`, y esta app le habla por un `<iframe>` oculto y `postMessage`. Funciona porque los tres puertos son el mismo _sitio_ (`localhost`).

| Servicio                  | Qué pide al puente                                                               | Respaldo si el puente no responde (`PuenteNoDisponible`)                                |
| ------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `services/municipality`   | `leerMunicipio(código)` (los activos del dashboard, con su color)                | `municipios.seed.ts`: Villeta, Ricaurte y Garzón, con el mismo DANE y color             |
| `services/formSchema`     | `leerFormulario(código, 'industria_comercio')` (lo último que FormMaker publicó) | el ICA de fábrica (`formSchema.mock.json`); la pantalla lo avisa                        |
| `services/declaracionIca` | `guardarDeclaracion(...)` (almacén `declaraciones` del dashboard)                | **ninguno**: responde `success: false` con el motivo. No finge un envío que se perdería |

**Recargar la página basta para ver una publicación nueva**: no hay suscripción, el JSON se lee al montar. Un formulario publicado que no tiene la forma mínima (`formSchema.steps` y `projectMeta`) se descarta con un `console.error` y se usa el de ejemplo.

**2. Las semillas** (`data/seeds/`, sin puente): 33 departamentos y 40 ciudades con códigos DANE (la capital de cada departamento más Villeta, Ricaurte, Garzón y algunas cercanas), 5 tipos de documento y las 450 actividades CIIU (`actividades.json`, en su propio chunk por `import()` dinámico). Las mismas actividades para todos los municipios.

**Los ids `1` (cédula) y `2` (NIT) de los tipos de documento son contrato con el JSON** (`tipo_documento === "2"` decide el dígito de verificación): no se reordenan.

El puente es **solo para la demo**. El día que exista un backend, se cambia el cuerpo de estos tres servicios y de las funciones de `services/catalog`; nada más.

## ICA — la declaración dirigida por el JSON

`pages/ICAForm/` **no** es un formulario escrito a mano. Recibe el JSON que **FormMaker** (`apps/form-maker`, en este mismo monorepo) exporta y lo _ejecuta_: dibuja los pasos y campos que declara, corre los cálculos encadenados, valida por pantalla, arma el payload `DeclaracionIcaE` y lo envía.

**La regla de cada línea: el consumidor no puede saber nada de ICA que no venga en el JSON.** Un nombre de campo, una fórmula o una validación escritos a mano es un error, no un atajo: es exactamente lo que ya se revirtió una vez (`0e2fd78`, el motor `SchemaForm` que vivía en `shared/forms/`). Lo único que se escribe a mano es _cómo se interpreta el contrato_, nunca _qué dice el contrato_.

Antes esta app tenía además RIT (tres trámites de JSX a mano); salió del monorepo el 2026-11-30. Si RIT vuelve, el camino es el mismo que ICA: un JSON de FormMaker, no JSX.

### Dónde vive cada pieza

```
types/formSchema.ts          EL contrato: calco de form-maker/src/types/exportForm.ts
types/{catalog,fieldConcept,fieldDate,formRuntime,fieldScript,maxDates,groupCheck,
       scriptRuntime,valores,richText,setup}.ts
                             los otros tipos que el motor nombra, calcados del mismo origen

lib/form-runtime/            el motor: 23 librerias portadas del simulador de FormMaker.
                             React-free, sin store, y sin nada de industria y comercio adentro.
                             Ejecuta CUALQUIER JSON del contrato.

lo especifico del dominio ICA
  services/formSchema.ts        el formulario: publicado por el puente o el de ejemplo
  services/declaracionIca.ts    el envio: lo guarda en el puente
  data/*.mock.ts                lo que no sale de ningun lado (catalogos del JSON, tablas)
  types/declaracionIca.ts       el tipo del payload
  lib/payloadSchema/            el arbol del contrato del backend + la coercion de tipos
  lib/contextTables/            fechas limite + UVT/SMMLV → RuntimeContext
  lib/catalogResolver/          los catalogos que declara el JSON → opciones reales

components/organisms/schema-form/   el renderer: pasos, filas, campos, grupo repetible y modal
                             introductorio. Generico sobre el contrato.

hooks/useIcaDeclaracion/     el flujo: puente motor ↔ pantalla

pages/ICAForm/               compone WizardShell + schema-form, manejado por el hook
```

**`components/organisms/schema-form/` no puede nombrar ICA. Ni un tipo, ni una prop, ni un `if`** (tampoco los átomos y moléculas que dibujan sus controles). Recibe un modelo ya construido y lo dibuja. Si al escribir algo aquí aparece la tentación de un caso especial "porque ICA necesita X", ese X pertenece al contrato (y hay que pedirlo en FormMaker) o a `services/` y `lib/payloadSchema`, nunca al renderer.

**El motor va en `lib/form-runtime/` y no junto a lo de ICA** por la misma razón: no sabe qué es una declaración de ICA. El mismo motor va a correr retención y autorretención sin cambios.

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

react-hook-form ni siquiera está instalado ya: salió con RIT. Los campos de `components/organisms/schema-form/` los maneja el runtime, y la carcasa visual (`components/templates/WizardShell`) no sabe qué fuente de estado hay detrás.

### Dos trampas de tipos que ya costaron sangre

1. **Los ids de catálogo van como TEXTO, siempre.** Los endpoints devuelven `number`. Las _condiciones_ toleran la diferencia (`looseEquals` normaliza los dos lados), pero la _validación_ no: `coerceValue` no convierte a texto para `select`/`search_select`/`toggle_group`/`radio_group`, así que un id numérico llega crudo a `z.string()` y **reprueba un campo que el contribuyente llenó bien y no tiene forma de corregir**. La conversión va en el adaptador (`lib/catalogResolver/catalogResolver.ts`), nunca en el control.

2. **Y a la salida, al revés.** El formulario guarda los ids como texto y el contrato del backend declara esas hojas como `number`, así que el payload que arma el motor manda `"2"` donde se espera `2` y System.Text.Json rechazaría la declaración entera. `coerceIcaPayload` (`lib/payloadSchema/payloadSchema.ts`) convierte cada hoja al tipo que declara el contrato. Un valor que no se puede convertir se devuelve **tal cual**, nunca como 0 ni como NaN: que el backend lo rechace es preferible a mandar un número inventado en una declaración tributaria.

### El input numérico no puede ser `type="number"`

Por spec de HTML su valor debe ser un float válido donde el punto es el separador **decimal**: ahí `"1.000"` vale uno y `"1.000,5"` es inválido y deja el campo en blanco. `NumberInput` es `type="text"` + `inputMode="decimal"` + filtro propio. Y **el texto formateado nunca sale del input**: al estado va siempre un `number`. Un `"1.000"` filtrado hasta el payload sería un error de tres órdenes de magnitud, en silencio, en una declaración tributaria.

El redondeo (al millar), los decimales y el recorte de signo corren **al salir del campo**, no mientras se escribe: redondeando en cada tecla, 499 pasaría a 0 apenas se escribe el 4.

### Datos que no salen del puente ni de una semilla de ubicaciones

Cada uno en su archivo. Son datos de ejemplo y se dicen como tales.

| Dato                                       | Dónde                        | Qué pasa sin él                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------ | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TARIFA_POR_MIL_MOCK`                      | `data/catalogos.mock.ts`     | **El impuesto de cada actividad da 0, y como toda la cadena cuelga de ahí, del renglón 17 al 40 dan cero.** Es un solo número para todas las actividades a propósito: una tabla inventada se leería como datos reales.                                                                                                                                                                                                                                                                                                                                  |
| Los siete catálogos sin endpoint           | `data/catalogos.mock.ts`     | `tipos_persona`, `periodos_anuales`, `tipos_declaracion`, `tipos_sancion`, `anios_gravables`, `clasificaciones_contribuyente` y `tipos_representante` quedan sin opciones; sin años gravables no se pasa del modal inicial. Los años son los diez que tiene la tabla de fechas de ejemplo (el más reciente, el año anterior al actual), así cada uno tiene fecha límite. Ojo con `tipos_persona`: FormMaker anota que el endpoint real sería `ListaTipoPersonaNoConvencional` (consorcio / patrimonio autónomo), que **no** es natural contra jurídica. |
| Fechas máximas de presentación y UVT/SMMLV | `data/contextTables.mock.ts` | La sanción por extemporaneidad (renglón 31) y los intereses de mora (37) no se autoliquidan. El diseño **falla abierto**: sin tabla no hay mora, y el campo queda escribible a mano en vez de mostrar un 0 bloqueado que parece un cálculo ya hecho.                                                                                                                                                                                                                                                                                                    |
| El ICA de fábrica                          | `data/formSchema.mock.json`  | Es el respaldo cuando nada se publicó. **También lo importa `pnpm verify`**: no moverlo ni borrarlo.                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

**El consumidor no deduce un catálogo por la ruta del payload.** Un campo con opciones necesita sus `options` o un `dataSource` cuyo nombre esté en `CATALOGOS_SOPORTADOS`; si no, queda vacío, y si es obligatorio no hay forma de seguir. Así quedaron el año gravable, la clasificación y el tipo de representante hasta el 2026-12-01, cuando FormMaker empezó a declararles el catálogo. `pnpm verify` lo comprueba sobre todo el JSON.

**Los ids de catálogo son contrato compartido y el JSON tiene tres escritos a mano**: `tipo_sancion === "1"` decide si la sanción se autoliquida, `tipo_sancion === "4"` revela la descripción, y `tipo_documento === "2"` es NIT. Si un catálogo se reordena, esas reglas se rompen **en silencio**.

### El arnés (`pnpm verify`)

No hay suite de tests y no la va a haber. Lo que sí hay es un arnés versionado, que es el mismo patrón que usa FormMaker:

```bash
pnpm verify   # tsc -p scripts/tsconfig.json  +  tsx scripts/verifyRuntime.ts
```

- `scripts/checkContract.ts` no corre: su único trabajo es **compilar**. Comprueba que el tipo calcado del contrato acepta el JSON real. Si falla, el emisor y este consumidor ya se separaron.
- `scripts/verifyRuntime.ts` ejecuta el JSON de ejemplo contra el motor y afirma 95 comprobaciones: la base gravable, el impuesto por actividad, la suma de la columna del grupo, la cadena 33/34 → 35 → 38 con saldo a cargo y a favor, el dígito de verificación por regla (también con el NIT escrito con puntos), el check del grupo, `visibleWhen`, `zodSchemaWhen`, la validación de solo las claves pedidas (`only`, ver "Rendimiento"), los adaptadores de catálogo (y que ningún campo con opciones del JSON quede vacío, y que cada año gravable tenga fecha límite), la coerción del payload, `projectMeta.requires`, y sobre un formulario mínimo armado ahí mismo: fechas con formato y rango, conceptos, rutas reservadas y pasos ocultos.

**Correrlo después de tocar el motor, el contrato o los adaptadores.** Los importes de los escenarios son múltiplos de 1000 a propósito: todos los renglones de plata declaran `rounding`, que aproxima al millar, así que con importes redondos el resultado esperado se puede escribir a mano.

**`formSchema.mock.json` es el ICA de fábrica del maketador**, regenerado el 2026-12-01 con `buildIcaExport()` de `apps/form-maker/tests/helpers/runtimeHarness.ts`. Para volver a sincronizar: exportarlo de nuevo, reemplazar el mock, `pnpm verify`.

### `projectMeta.requires`: lo que el formulario pide saber hacer

El emisor declara en `projectMeta.requires` cada palabra del contrato que el formulario usa (`type:date`, `field.prefix`, `helper:uvt`, `catalog:actividades`…). `lib/form-runtime/formRequires` tiene la lista de las que este consumidor cumple y `useIcaDeclaracion` **rechaza el formulario** si pide una que no está (pantalla de error y las palabras en la consola). Ejecutarlo a medias haría declarar al contribuyente algo distinto de lo que el municipio armó, sin aviso.

- **Una palabra se agrega a `formRequires.constants.ts` solo después de que el motor o el renderer la cumplan de verdad.** Agregarla para "destrabar" un JSON es exactamente el desfase silencioso que esto existe para evitar.
- Los `catalog:*` no están en esa lista: los conoce el resolutor, y `CATALOGOS_SOPORTADOS` (`lib/catalogResolver/catalogResolver.ts`) tiene que crecer junto con su `switch`.
- Un JSON sin `requires` (exportado antes de que existiera) pasa.

### Al día con el maketador (2026-11-30)

Portado del simulador: `date` (fecha, rango `{desde, hasta}`, con hora, y `dateFormat`, que solo se aplica al armar el payload: por dentro es siempre AAAA-MM-DD), `tel` y `email` (el patrón ya viene en el `zodSchema`; el `type` trae el teclado del celular), `datalist` (sugiere, no restringe), prefijo y sufijo de los numéricos (dentro de la caja, nunca en el valor, y dichos en la etiqueta al lector), `placeholder`, `field.tooltip` (`molecules/FieldTooltip`, también junto a una etiqueta externa), pasos ocultos (`step.hidden`: no se navegan, calculan y viajan), conceptos tributarios (`apiBinding.kind: 'concept'`, lista `conceptos` al final del payload, solo si el formulario declara alguno), la defensa contra `__proto__`/`constructor`/`prototype` en las rutas del payload, `dvNit` con el NIT escrito con puntos y el redondeo simétrico de negativos en `round`.

También del simulador: los calculados y los bloqueados van `readOnly` (se enfocan y el lector llega a su valor) y no `disabled`; ids únicos por repetición del grupo (`campo-<nombre>-<n>`); el error ligado al control con `aria-invalid`/`aria-describedby`; "(obligatorio)" en palabras; los grupos de opciones nombrados con `aria-labelledby` y los chips con `aria-pressed`. Y desde el 2026-12-03 (issue #16): el modal de entrada es un diálogo nombrado por su título y lo de detrás (`IcaFormOrigin` y `WizardShell`) queda `inert` mientras se ve; al cambiar de paso o abrir el modal el foco va al título (`data-step-title`), un "Siguiente"/"Continuar"/"Enviar" que no deja avanzar lleva el foco al primer error (`aria-invalid` o `data-schema-error`, la caja de checks de un grupo) y una línea `role="status"` dice "Paso N de M" o cuántos errores hay. Todo eso vive en `hooks/useWizardFocus`, genérico; `next`, `nextIntro` y `submit` de `useIcaDeclaracion` devuelven un `StepAdvanceOutcome` (`types/wizard.ts`). El `search_select` es modal: Tab da la vuelta adentro, al cerrar el foco vuelve al botón, la elegida lleva `aria-current` y una marca, y el conteo es `aria-live`.

**Falta portar** (vive en el simulador del maketador, `Simulador (FormSimulator)` de su `docs/Decisiones.md`): las reglas de celular (filas apiladas bajo 40rem, inputs de 16 px y opciones de 44 px con dedo, barra Anterior/Siguiente pegada abajo, Enter que salta al siguiente campo, la lista de búsqueda a pantalla completa en `dvh`, el botón Atrás de Android que cierra primero la capa abierta).

### Lo que el contrato define y este JSON no ejercita

Actualemente (2026-12-11) ya se probo contra datos reales: `checkbox`, `checkbox_group`, `textarea`, `file`, `rich_text`, `prelude`, `options` locales, `row.styles`, `date`, `datalist`, `field.tooltip`, `placeholder`, los conceptos y los pasos ocultos (estos cinco últimos sí pasan por el arnés con un formulario mínimo).

### El bundle

`/ICA` se carga con `lazy` + `Suspense` (`routes.tsx`): el motor, `zod`, el renderer y el hook `useIcaDeclaracion` viajan en el chunk de ICA (~440 kB) y no en el inicial (~294 kB). Salen en chunks aparte, por `import()` dinámico: el ICA de fábrica (~50 kB) y las 450 actividades (~54 kB). Las cifras subieron con Vite 8 (antes ~340 y ~246 kB); `zod` y el motor siguen sin estar en el inicial.

**Qué se deja fuera de los índices, a propósito**, para que el motor y `zod` no entren al chunk inicial (se importan por su carpeta, igual que las lazy boundaries de FormMaker):

- Átomos `AffixFrame`, `DatalistInput`, `DateInput`, `NumberInput`, `RichTextView` y `SearchSelectOption`; moléculas `DateRangeInput`, `FieldTooltip`, `SearchSelect` y `SearchSelectList`; todo `organisms/schema-form/`.
- Los hooks `useIcaDeclaracion`, `useWizardFocus` y `useSearchSelect` (`hooks/index.ts` solo exporta `useIsMobile`).
- `lib/` no tiene `index.ts`: cada carpeta se importa por separado.

No hay `check:chunks` en esta app: se comprueba con `pnpm build` mirando el tamaño de los chunks. Si el inicial sube mucho de ~294 kB, algo del motor se coló por un índice.

## Rendimiento

En el PC del trabajo (un i7 de segunda generación) escribir en el portal salía a tirones: con una tecla sostenida, las letras aparecían de a 40. Se midió y se arregló el 2026-12-02, y el 2026-12-03 se comprobó en ese mismo PC: cada tecla cuesta 11–14 ms en desarrollo y 7 ms en producción, contra 33 ms entre repeticiones. El plan, las mediciones de antes y después y cómo repetirlas están en **`docs/Rendimiento.md`**, y los medidores en `scripts/perf/` (`medir.mjs`, `teclaSostenida.mjs`, `motor.ts`). El costo no era el motor (0,1 ms por tecla) sino **redibujar de más**, y el modo desarrollo multiplica el costo de cada elemento de React creado (guarda una traza de pila por cada uno). Lo que lo mantiene rápido, y se rompe sin que nada avise:

- **`SchemaRow` y `SchemaField` van con `memo` y reciben lo de cada campo ya resuelto** (`fieldPropsFor` en `SchemaRowsGrid.utils.ts`), nunca el `scope` ni el `api` enteros, ni un objeto o una función nuevos en cada render: cualquiera de esos redibuja el paso completo con cada letra. Una prop nueva de un campo va en `SchemaFieldProps` (`types/schemaForm.ts`) y en `fieldPropsFor`; la comparación de la fila la toma sola.
- **Las funciones que el hook pasa hacia abajo son estables entre teclas**: `setValue` con `useCallback`, y los botones (`next`, `nextIntro`, `submit`) leen `snapshotRef`, no `snapshot`. Con `snapshot` en sus dependencias cambian en cada tecla y el pie se redibuja.
- **En cada tecla se validan solo las claves reveladas** (`validateRuntime(model, snapshot, context, only)`): validar un campo que reprueba arma un `ZodError` con su traza. Lo que se revela se valida al revelarlo, en `revealKeys`; un error que se muestre por otro camino tiene que pasar por ahí.
- **`hydrateFieldSchemas` guarda cada validador por el texto de su schema** (`zodHydrate.ts`), igual que `compileCached` con los scripts.
- **La api del formulario va por contexto** (`providers/schemaForm`, que leen `SchemaForm` y `SchemaIntroModal`) y **`IcaWizard` recibe solo lo que no cambia al escribir**: si se le pasa la api, o algo nuevo en cada render, la carcasa entera vuelve a dibujarse con cada tecla. Los manejadores de `useWizardFocus` son nuevos en cada render de `IcaWizard`, y eso está bien solo porque `IcaWizard` no se redibuja al escribir (únicamente al navegar).
- **La carcasa va con `memo`**: `IcaWizard`, `Footer`, `Header`, `Banner`, `IcaFormOrigin`, `IcaPageHeader`, `StepperBar` y `TitleStep`, y la etiqueta de cada campo (`SchemaFieldLabel`). Pasarles un objeto o una función armados en el render los vuelve a dibujar con cada tecla.
- **`SearchSelect`**: la lista sigue a lo buscado con `useDeferredValue`, al abrirse dibuja primero 30 filas y las demás en segundo plano (`SearchSelectList`), y cada fila (`SearchSelectOption`) es un componente con `memo`, para que React pueda pausar entre filas.

Después de tocar el renderer o el hook: `node scripts/perf/medir.mjs --escenarios=direccion --cpus=4` con `pnpm dev`. Escribiendo en Dirección se redibujan 7 componentes y se crean ~42 elementos por tecla; si esos números saltan, se rompió un `memo`.

## Restricciones

- `noUnusedLocals` y `noUnusedParameters` están activos: el build falla ante una declaración sin uso.
- Tailwind CSS v4 (no v3): no hay `tailwind.config.js`; la configuración vive en el CSS con `@theme`.
- El municipio llega por `?c=<código DANE>`; se espera cifrarlo, así que no escribirlo a mano en URLs.
- **No romper los `memo` del renderer ni de la carcasa** (ver "Rendimiento").
- **Imports relativos, sin alias; entre niveles de `components/` por el índice del nivel, dentro de un nivel por la carpeta, y nunca hacia arriba** (ver "Imports").
- **Nada de ICA se escribe fuera de su JSON**: ni un nombre de campo, ni una fórmula, ni un paso.
- **`types/formSchema.ts` es un calco, no una redacción.** Se copia de `apps/form-maker/src/types/exportForm.ts`; cuando el emisor cambia, se vuelve a copiar. Reescribirlo a mano es como las dos definiciones se separan sin que nada avise.
- **Una palabra se agrega a `formRequires.constants.ts` solo cuando el motor o el renderer la cumplen de verdad** (ver arriba).
- **Los datos compartidos pasan por `@autoliquidables/puente-local`**, nunca por `localStorage` ni por un `fetch` a otra app. El cliente vive en `services/puente.ts`.
- **Faltan portar del simulador** las reglas de celular (ver "Al día con el maketador").
