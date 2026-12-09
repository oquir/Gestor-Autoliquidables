# Gestor Autoliquidables (monorepo)

Tres aplicaciones de 1cero1 en un solo repositorio:

| Carpeta                   | Qué es                                                                                        | Historial anterior                                               |
| ------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `apps/tax-filing-manager` | Dashboard Gestor Autoliquidables: RIT, declaraciones, pagos y configuración de cada municipio | Este mismo repositorio (`oquir/Dashboard-Gestor-Pagos`)          |
| `apps/form-maker`         | FormMaker (antes Form Orchestrator): arma el formulario de cada municipio y exporta su JSON   | `oquir/Form-Orchestrator`                                        |
| `apps/taxpayer-portal`    | Consumidor del formulario: el contribuyente declara el ICA con el JSON que exporta FormMaker  | Ninguno (copia limpia del front de `GestorPagosWeb`, 2026-11-30) |

## Comandos

Desde la raíz, con Node 24 o más nuevo y pnpm 12.18.0 (los dos los exige `devEngines`):

```sh
pnpm install            # instala las tres apps
pnpm dev                # arranca las tres a la vez (dashboard :5173, FormMaker :5174, consumidor :5175)
pnpm dev:dashboard      # solo el dashboard
pnpm dev:formularios    # solo FormMaker
pnpm dev:portal # solo el consumidor
pnpm build              # compila las tres
pnpm preview            # sirve lo compilado de las tres (mismos puertos que dev)
pnpm preview:dashboard  # solo el dashboard compilado
pnpm preview:formularios # solo FormMaker compilado
pnpm preview:portal # solo el consumidor compilado
pnpm lint               # ESLint + chequeo de Prettier en las tres apps
pnpm lint:fix           # ESLint con --fix + Prettier --write
pnpm format             # Prettier --write
```

## Hooks de git (Husky)

`pnpm install` **en la raíz** instala dos hooks (lo hace el script `prepare`). Quien instala solo dentro de una app no los tiene.

- **pre-commit**: `lint-staged` corre ESLint `--fix` y Prettier solo sobre los archivos del commit (`lint-staged.config.js`). Lo que se arregla solo vuelve al commit; un error de ESLint que no se arregla solo lo detiene. No corre el lint completo, que tarda minutos: para eso sigue `pnpm lint`.
- **commit-msg**: `commitlint` exige el encabezado `tipo(alcance): mensaje`, con el tipo en minúsculas (`feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`) y hasta 100 caracteres (`commitlint.config.js`). El mensaje puede ir en español; los merges no se revisan.

`git commit --no-verify` salta los dos hooks: solo para emergencias. Los hooks corren en cada máquina, no en GitHub: lo que se fusiona desde la web no pasa por ellos. En VS Code o GitHub Desktop, el hook necesita que `node` y `pnpm` estén en el PATH.

## La demo: tres apps, sin backend

No hay backend ni Mockoon: todo corre en el navegador. Cada app tiene su puerto y el navegador aísla IndexedDB por origen (el puerto cuenta), así que para compartir datos el dashboard sirve `/puente.html`, una página sin interfaz dueña de la base `autoliquidables-compartido`. FormMaker y el consumidor le hablan por un `<iframe>` oculto y `postMessage`. El código está en [`packages/puente-local`](packages/puente-local/README.md) y funciona porque los tres puertos son el mismo _sitio_ (`localhost`).

```
 dashboard :5173 ───────────── puente.html (la base compartida)
      │ Editar formulario         ▲                 ▲
      ▼                           │ publica         │ lee y guarda
 FormMaker :5174 ──── Subir ──────┘                 │
                                                    │
 consumidor :5175 ◄──────────── Abrir declaración ──┘
```

**Guion de la demo** (las tres encendidas con `pnpm dev`):

1. Dashboard (`:5173`) → inicia sesión como 1cero1 → **Municipios** → elige uno. En **Formularios** verás "Sin formulario publicado".
2. **Editar formulario** abre FormMaker con el municipio (`?municipio=<código DANE>`). Cambia algo (por ejemplo la etiqueta de un campo) y pulsa **Subir**: el aviso dice "Formulario publicado · versión 1".
3. De vuelta en el dashboard la fila ya dice "Publicado el … · versión 1", sin recargar.
4. **Abrir declaración** abre el consumidor (`:5175/ICA?c=<código DANE>`) con el color del municipio y el formulario recién publicado. Cada vez que publiques otra versión, **recarga** la página del consumidor.
5. Llena y envía: la declaración queda en el almacén `declaraciones` de la base compartida.

**Si el dashboard no está corriendo**, nada se rompe pero nada se comparte: FormMaker avisa con un aviso amarillo que la subida fue simulada y el consumidor carga el ICA de fábrica diciendo que es de ejemplo. Los datos viven en el IndexedDB del navegador, en el origen del dashboard: borrarlos, o usar otro navegador, los vacía.

**Direcciones.** Por defecto las de local; se cambian al desplegar: `VITE_FORM_BUILDER_URL` y `VITE_TAXPAYER_PORTAL_URL` en el dashboard, `VITE_PUENTE_URL` en FormMaker y en el consumidor, y `VITE_PUENTE_ORIGENES` en el dashboard (quién puede hablarle al puente). Los tres puertos están fijos (`strictPort`): si uno está ocupado, Vite falla en vez de moverse a otro y dejar los enlaces rotos.

Cada app tiene su propio README con lo que hace, cómo se usa y dónde está su documentación: [`apps/tax-filing-manager/README.md`](apps/tax-filing-manager/README.md), [`apps/form-maker/README.md`](apps/form-maker/README.md) y [`apps/taxpayer-portal/README.md`](apps/taxpayer-portal/README.md).

## Dependencias

- **Cada app conserva su propio `pnpm-lock.yaml`** (`sharedWorkspaceLockfile: false` en `pnpm-workspace.yaml`). Por eso `pnpm audit` y `pnpm update` se corren **dentro de cada app**: en la raíz solo revisan las herramientas compartidas (ESLint, Prettier).
- **No se instalan versiones publicadas hace menos de 7 días** (`minimumReleaseAge`). Si una actualización no aparece, puede ser eso.
- **Los scripts de instalación de las dependencias están bloqueados** salvo los aprobados en `allowBuilds` (hoy `esbuild` y `@tailwindcss/oxide`).

## Historial

Los dos primeros repositorios se unieron el 2026-11-10 **sin reescribir el historial**: cada commit conserva su hash original, que se puede comparar con el del repositorio de donde viene.

- Cada proyecto tiene su primer commit: `0a35f3f` (dashboard) y `5503bd9` (FormMaker). `git log --max-parents=0 --all` los muestra.
- Los commits anteriores a la unión tienen los archivos en la raíz, como estaban ese día. Para seguir un archivo desde el principio: `git log --follow apps/form-maker/src/App.tsx`.
- La app se llamó Form Orchestrator hasta el 2026-11-13; ese día se renombró a FormMaker y su carpeta pasó de `apps/form-orchestrator` a `apps/form-maker` con un commit normal, sin tocar el historial.
- El dashboard estuvo en `apps/dashboard` hasta el 2026-11-16; ese día se renombró a Gestor Autoliquidables y su carpeta pasó a `apps/tax-filing-manager`, también con un commit normal.
- `apps/taxpayer-portal` entró el 2026-11-30 como **copia limpia**, sin historial: viene del front de `GestorPagosWeb` (otro repositorio, que conserva su historial y sus APIs). Es solo ICA y no usa backend.
- Las ramas `Desarrollo` y `feat-Conceptos-Tributarios` vienen del repositorio original de FormMaker (`oquir/Form-Orchestrator`).
