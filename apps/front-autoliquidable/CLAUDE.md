# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**FrontAutoliquidable** is a React 19 + TypeScript + Vite application that provides multi-step web forms for RIT (registro/inscripción/trámite) and ICA (impuesto de industria y comercio) municipal tax management.

## Commands

Package manager is **pnpm** (`pnpm-lock.yaml` present, version pinned in `packageManager`) — use `pnpm install` / `pnpm add`, not npm/yarn/bun. Approved install scripts (`@tailwindcss/oxide`, `esbuild` — both download a native binary and are dead without it) live in `pnpm-workspace.yaml` under `allowBuilds`, not in `package.json` — pnpm 11 moved that setting out of `package.json`, where a `pnpm.onlyBuiltDependencies` block is silently ignored with only a warning.

```bash
pnpm dev        # Dev server with HMR at localhost:5173
pnpm build      # Type-check (tsc -b) + Vite bundle → dist/
pnpm lint       # ESLint (con las reglas de capas) + chequeo de Prettier
pnpm lint:fix   # ESLint --fix + Prettier --write
pnpm format     # Prettier --write
pnpm preview    # Serve production build locally
pnpm verify     # ICA only: contract typecheck + runtime harness (see "ICA" below)
```

**ESLint + Prettier son el linter y el formateador, y su configuración es la de la raíz del monorepo** (`eslint.config.js`, `.prettierrc.json`): 2 espacios, comillas simples, sin punto y coma, 100 columnas. Esta app venía de Biome (4 espacios y punto y coma) y se pasó al estándar el 2026-11-30 en dos commits: la configuración y uno solo de formato. No hay orden automático de clases de Tailwind: el orden es manual.

Dos reglas nuevas de `react-hooks` 7 (`set-state-in-effect` y `refs`) y `no-non-null-assertion` están en **aviso**, no en error, para esta app: señalan efectos y refs que se escribieron antes de que existieran (`useIcaDeclaracion`, `useEntity`, `useDataListMun`, `SearchSelect`, `ThemeProvider`). Son deuda conocida para revisar una por una, no ruido para silenciar. Biome también avisaba de accesibilidad en los íconos SVG (`noSvgWithoutTitle`) y de índices como `key`; ESLint no trae esas reglas y no se agregó `jsx-a11y` todavía.

**El `eslint.config.js` de la raíz también hace cumplir las capas FSD** con `no-restricted-imports`, un bloque por capa (ver "Architecture" abajo). Una violación es un **error**: `pnpm lint` falla.

There is no test suite and there will not be one. What exists instead is `pnpm verify`, a versioned harness for the ICA engine — see "ICA — the schema-driven declaration" below. It is not a test runner: it is the thing that lets you re-check the engine when the JSON changes.

Husky is installed but its hook is **not active**: there is no `core.hooksPath` set, no `.git/hooks/pre-commit`, and no `.husky/` at the Git root (`GestorPagosWeb/`), only inside this subdirectory. The `prepare` script runs from here on `pnpm install` and logs `.git can't be found` because there is no `.git` in `FrontAutoliquidable/` — it does not install anything. `.husky/pre-commit` (`pnpm exec lint-staged`) is dead code until the hook is wired up at the repo root; do not assume it runs on commit.

## Path Aliases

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

**Always import cross-layer with the layer alias, never with the bare `@/`.** `@shared/ui/base` and `@/shared/ui/base` resolve to the same file, but only the first is matched by the ESLint boundary rules below, which also forbid `@/**` outright.

**Within your own slice, import with a relative path, not the alias.** `src/pages/rit/components/views/CancelForm/CancelForm.tsx` importing a sibling under `pages/rit/` should say `../../constants` or similar, not `@pages/rit/constants`. This is what lets the ESLint rule below tell "this file reaches into a forbidden layer" apart from "this file names its own slice by its full alias path" — the latter is a style violation the rule also catches (on purpose, see below), and the fix is always to switch to a relative path, never to add an exception.

## Environment Variables

```
VITE_API_BASE   # Backend base URL (default: /). Set in .env or .env.local.
```

The municipality code is read from the URL query string (`?c=<codigoMunicipio>`). It is expected to be encrypted in the future, but for now travels as plain text.

## Architecture — Feature-Sliced Design

`src/` is organized into seven FSD layers. A layer may only import from layers **strictly below** it in this order:

```
app         →  bootstrap: providers composition, router, entry point, global styles
pages       →  full screens (RIT's three trámites, ICA, not-found)
processes   →  multi-step business flows (the RIT wizard)
widgets     →  self-contained composite blocks used by more than one page
features    →  a user interaction that delivers value on its own
entities    →  domain model (data shape + the UI/logic tied to it)
shared      →  business-agnostic: UI kit, generic hooks/libs, api client, config
```

**This order deviates from "classic" FSD 1.0 in one place, deliberately: `pages` sits above `processes`, not below it.** The wizard hooks in `processes/rit-tramite/` are internal state machines a single page composes (`CancelForm.tsx` calls `useCancelWizard()`) — not flows that span multiple routed pages, which is what the classic ordering assumed. Putting `pages` above `processes` matches how the code is actually wired; the reverse order created a real circular dependency during the migration (see the `entities/rit-tramite/` entry below). Modern FSD (2.x) dropped `processes` as a standard layer for exactly this kind of ambiguity — this project keeps the name because `processes/rit-tramite/` genuinely models a multi-step flow, just one scoped to a single page rather than to multiple routes.

### The rule is enforced, not just written down

El `eslint.config.js` de la raíz tiene un bloque por capa (`src/pages/**`, `src/processes/**`, `src/widgets/**`, `src/features/**`, `src/entities/**`, `src/shared/**`) con `no-restricted-imports` en `error` contra los alias de cada capa de arriba, y un permiso extra para que `entities/catalog` lea `@entities/municipality`. `pnpm lint` falla ante una violación.

**Watch the glob syntax if you ever touch these rules**: `noRestrictedImports`' `group` patterns are gitignore-style, and a single `*` does not cross `/`. `@pages/*` matches `@pages/rit` (one segment) but silently does **not** match `@pages/rit/components` (two segments) — half the real violations in this codebase went undetected on the first pass because of this. Every pattern here uses `**`.

`entities/catalog/**` gets a **narrower, separate override** that relaxes the entities rule to allow `@entities/municipality/**`: `useDataListMun` needs the active municipality's `codigo` to know which department/city/document list to fetch, since catalog data is scoped per municipality. This is the one entity-to-entity reference in the codebase, and it is the kind FSD itself treats as the standard tolerated exception (one entity referencing another's identifier) rather than a sign the layer map is wrong. It is intentionally the _only_ such exception — do not add another one to silence a real violation; move the offending code instead (see the worked examples below for what that looked like in practice).

### What lives where

- **`app/`** — `App.tsx`, `main.tsx`, `router/Routes.tsx` (composes the provider tree per route), `styles/index.css`, the ambient `.d.ts` files. `index.html`'s `<script src>` points at `app/main.tsx`.
- **`pages/`**
  - `pages/rit/` — everything specific to the RIT screen: `RITForm.tsx`, the three trámite components (`components/views/{Cancel,Inscription,Modification}Form/`) with their steps, the shared `Form/` chrome (`FormLayout`, `FormRenderer`, `FormErrorHandler`, `FormLoader`), `formNotices/`, `TypeIdentityPerson`, `constants/FormMaps.tsx`, `mocks/`, and the remaining page-only types (`LegalNotes.ts`).
  - `pages/ica/` — `ICAForm.tsx` (composes `WizardShell` + `schema-form`, driven by `processes/ica-declaracion`), `IcaPageShell` (its own header — RIT's `Title` names the RIT trámites) and `IcaNotice`. **The screen does not know which fields exist**: the JSON declares them. See "ICA — the schema-driven declaration" below.
  - `pages/not-found/` — `NotFound.tsx` + its `isInvalidAccess` helper (checks whether `?c=` is present/valid).
- **`processes/ica-declaracion/`** — `useIcaDeclaracion` (the bridge between the engine and the screen: fetches the JSON, holds the answers, gates each step, submits) and `catalogResolver` (the eight catalog names the JSON declares → real options). The resolver lives here and not in `entities/declaracion-ica/` because adapting the real DTOs means naming `@entities/location`, `@entities/activity` and `@entities/document-type`, and one entity may not import another.
- **`processes/rit-tramite/`** — the three wizard hooks (`useCancelWizard`, `useInscriptionWizard`, `useModificationWizard`) with their mappers (`use*Wizard.utils.ts`), the shared `toNull` helper (`utils.ts`), the backend payload types (`Solicitud*E.ts`, `SolcitudComercioE.ts`), and the submission call (`InsertDataRequest.ts`).
- **`widgets/`**
  - `widgets/wizard-shell/` — the carcasa shared by the three trámites: fondo, `Header`, `StepperBar`, `TitleStep`, the field slot, and the footer actions. `FormProvider` deliberately stays **outside** it, in each `*Form.tsx` — the widget doesn't know react-hook-form exists, which is what will let ICA reuse it with a different state source.
  - `widgets/schema-form/` — the renderer that draws any JSON of the contract: `SchemaForm` → `SchemaStep` → `SchemaRowsGrid` → `SchemaField`, plus `SchemaGroupBand` (repeatable groups), `SchemaIntroModal` and `ui/` (one control per field type). **Nothing in here may name ICA.**
  - `widgets/rit-page-shell/` — `Banner`, `Title`, and `SkeletonLayout` (a loading placeholder that visually mimics the RIT page using the _real_ `Banner`/`Title`, not generic stand-ins). Consumed by two different `pages/` slices (`pages/not-found/NotFound.tsx` and `pages/rit/.../FormLoader.tsx` / `FormErrorHandler.tsx`), which is exactly why it can't live inside either page.
- **`features/`** — `switch-tramite/` (`Nav`, `TabContext`/`TabProvider`, `useChangeForm`, `useNavBar`, `useTabContext`, the tab list `TypeForm` and the `TypesForm` union), `legal-representative/` (`LegalRepresentative` + `useLegalRepresentative`), `accountant/` (`Accountant`). There is no `upload-documents/` feature — see "Deviations from the original plan" below.
- **`entities/`** — `municipality/` (`EntityContext`/`EntityProvider`, `useEntity(Context)`, `DataEntity`, `RepLegMock`, the `EntityServices` API call), `activity/` (`Activity` type + the whole `OptimizedSelect` tree), `location/` (`CityDto`, `DepartmentDto`), `document-type/` (`DocumentDto`), `catalog/` (`DataListMunContext`/`Provider`, `useDataListMun(Context)`, `useDepartamentoMun`, `DataListMunServices`), `declaracion-ica/` (the ICA-specific half: schema + payload services, the `DeclaracionIcaE` contract with its type coercion, the context tables, and the mocks for what the backend does not expose yet), and `rit-tramite/` (see below).
- **`shared/`** — `ui/` (the design system, still split into `base/feedback/navigation/overlays/wizard-actions` — the semantic grouping was kept on purpose over a flat list, see the pnpm/Biome migration history), `providers/theme/` and `providers/dialog/` (context + provider + hook, co-located — see "Why Theme/Dialog live in shared, not app" below), `lib/` (generic hooks: `useIsMobile`, `useContainerClasses`; helpers: `getFieldErrorMessage`, `inputClasses`), `api/` (`http.ts`, `ApiResponse`/`ApiResponseSingle`), `config/` (`FormDialogs`, `FileAcceptTypes` — the latter has zero consumers, pre-existing dead code, not removed), `icons/`, `types/` (`ThemePalette` **plus the whole Form-Orchestrator contract** — `formSchema.ts` and friends), and `lib/form-runtime/` (the 17 ported libraries that execute that contract; React-free, business-agnostic).

### Why `entities/rit-tramite/` exists, and what it fixed

The three trámite step-configs (`cancelSteps`/`inscriptionSteps`/`modificationSteps`, i.e. which fields belong to which step) and the three `*FormValues` types were originally sitting in `pages/rit/` — right next to the form components, by file-naming convention (`<Form>.config.ts` beside `<Form>.tsx`). Moving the wizard hooks into `processes/rit-tramite/` exposed that this was a **real circular dependency, not a misplaced-file accident**: the process needed the page's config to validate per step and type its `useForm<T>()`, while the page needed the process's hook to run the wizard. Neither direction alone is wrong — the data was just in the wrong layer.

Checking whether `pages/rit`'s own step _components_ (`EntityStep.tsx`, `ContributorStep.tsx`, ...) ever read `CancelFormValues` or `cancelSteps` directly confirmed they don't — those files are untyped RHF field lists, oblivious to the specific form-values shape. The config and the values type are process-only data that happened to be filed under the page.

Moving them into a **new entity**, `entities/rit-tramite/`, rather than into `processes/rit-tramite/` itself, was necessary because `features/legal-representative` _also_ needs `InscriptionFormValues` and `inscriptionSteps` (to compute `RL_FIELDS`/`ACC_FIELDS`), and `processes/rit-tramite` already needs `RL_FIELDS`/`ACC_FIELDS` back from that feature. Putting the config/types in `processes` would have traded one cycle (processes↔pages) for another (processes↔features). An entity sitting below both breaks it cleanly: both import downward, neither imports the other.

The four `Solicitud*E.ts` payload types (what actually gets POSTed) and `InsertDataRequest.ts` did **not** need this treatment — nothing outside `processes/rit-tramite` reads them, so they moved straight into `processes/rit-tramite/` with no entity involved.

### Why Theme/Dialog providers live in `shared/`, not `app/`

The original plan called for `ThemeProvider`/`DialogProvider` to live in `app/providers/`, on the reasoning that "the provider is bootstrap." That turned out to be wrong once checked against real consumers: `widgets/wizard-shell/Header.tsx` and `shared/ui/wizard-actions/Footer.tsx` both call `useThemeContext()` directly. If the provider (and its context, and its hook) lived in `app/` — the topmost layer — nothing in `shared/` or `widgets/` could import the hook without reaching _upward_, which `noRestrictedImports` forbids and which makes no structural sense (the top layer exists to compose everything below it, not to be reached into).

The fix: `ThemeContext`/`ThemeProvider`/`useThemeContext` and `DialogContext`/`DialogProvider`/`useDialogContext` all live in `shared/providers/theme/` and `shared/providers/dialog/` — co-located, each folder self-contained. `app/router/Routes.tsx` still does the **composition** (nests `ThemeProvider > EntityProvider > ... > DialogProvider` per route), which is what "providers composition lives in app" actually means in practice: the wiring is in `app`, the implementation is in `shared`.

### One canonical definition per type

Two pre-existing duplicates surfaced while co-locating types during the migration and have since been merged: `ThemePalette` was declared both in `shared/types/ThemePalette.ts` and, identically, inside `shared/providers/theme/types.ts`; `DataEntity` was declared both in `entities/municipality/model/DataEntity.ts` and, identically, inside `useEntity.types.ts` (the copy `useEntity.ts` actually imported). Neither ever caused a bug — both copies were structurally identical, so TypeScript never complained — but they were two sources of truth for the same shape. In both cases the non-canonical file now does `import type { X } from './X'; export type { X };` instead of redeclaring it, so every existing import site (including the relative ones, like `dialog/types.ts` pulling `ThemePalette` from `../theme/types`) kept working unchanged. Verified byte-identical build output before/after (both are `import type`, erased at compile time).

**The convention going forward**: before adding a type, check whether it already exists somewhere reachable — `entities/*/model/`, `shared/types/`, or the owning feature/widget — rather than declaring a fresh local copy that happens to have the same shape.

### Route / Context hierarchy

`app/router/Routes.tsx` wraps each route in its provider tree. The RIT route nests providers in this order:

```
ThemeProvider → EntityProvider → DataListsMunProvider → TabProvider → DialogProvider → RITForm
```

ICA nests `ThemeProvider → EntityProvider → DataListsMunProvider → DialogProvider → Suspense → ICAForm`. It reuses `DataListsMunProvider` rather than fetching the four catalogs again, and the page itself is behind `React.lazy` so that `/RIT` does not download the form engine and `zod`.

- `EntityProvider` (`entities/municipality/`) fetches the current municipality entity by `?c=` query param using a manual `useState` + `axios` + `AbortController` flow. Exposes `data`, `status`, `loading`, `error`, `codigo`, `run`, `refetch`.
- `DataListsMunProvider` (`entities/catalog/`) caches departments, cities, document types, and economic activities for the active municipality. Uses the same manual fetch pattern as `useEntity`; activities are cached in a `Map<codigo, Activity[]>` ref to avoid re-fetching.
- `TabProvider` (`features/switch-tramite/`) tracks which RIT form variant (`inscripcion` / `actualizacion` / `cancelacion`) is currently active in the Nav.
- `DialogProvider` (`shared/providers/dialog/`) exposes `showDialog` / `hiddenDialog` for the success/error modal used after submission.

There is **no TanStack Query and no global ErrorBoundary**. State is managed with React's built-in primitives and direct axios calls.

Zod **is** used at runtime, but only in ICA and only because the contract forces it: the JSON delivers its validation rules as Zod source strings, so the consumer hydrates them with `new Function("z", ...)`. RIT still validates with react-hook-form `rules` and no schema.

### RIT form structure

The three RIT trámites (Inscripción, Actualización, Cancelación) each follow the same anatomy and are **three independent components by design** — do not propose unifying their logic, fields, validation, or mappers, even when they share code. See "Why three separate forms" below. The **visual shell** is shared (`widgets/wizard-shell/`) — that is a different thing from unifying trámite logic, see the same section.

For each trámite (`pages/rit/components/views/<Form>/`):

```
pages/rit/components/views/<Form>/
  ├─ <Form>.tsx           ← sets up FormProvider, composes WizardShell, renders the active step
  └─ <stepFolder>/        ← e.g. cancelSteps/, inscriptionSteps/, ModificationSteps/
      ├─ EntityStep.tsx
      ├─ ContributorStep.tsx
      ├─ ...              ← additional steps (DirectionStep, EconomicActivityStep, LegalRepresentativeStep)
      ├─ FinalStep.tsx
      └─ index.ts
```

The step **config** (`<Form>.config.ts` — id/title/subtitle/fields per step) and the form's **values type** (`*FormValues`) no longer live next to `<Form>.tsx` — they're in `entities/rit-tramite/model/`, imported by both `processes/rit-tramite` and `features/legal-representative`. See "Why `entities/rit-tramite/` exists" above before moving them back.

Each step file is **hand-written JSX** using shared form primitives (`TextInput`, `Select`, `FileInput`, `TypeIdentityPerson`) from `@shared/ui/base` and `@pages/rit/components/forms`. Validation rules are declared inline on each input via the `rules` prop (forwarded to `react-hook-form`):

```tsx
<TextInput
    name="numeroDocumento"
    rules={{ required: '...', pattern: { value: /^[0-9]+$/, message: '...' }, ... }}
    required
/>
```

Conditional rendering (e.g. NIT vs. natural person branch) is done with `useWatch` reading the relevant field and toggling JSX.

### Wizard hooks (`processes/rit-tramite/`)

```
processes/rit-tramite/
  ├─ useCancelWizard.tsx          ← step state, validation, submit, dialog
  ├─ useCancelWizard.utils.ts     ← mapper: form values → FormData
  ├─ useInscriptionWizard.tsx / .utils.ts / .types.ts
  ├─ useModificationWizard.tsx / .utils.ts / .types.ts
  ├─ InsertDataRequest.ts         ← the POST call
  ├─ Solicitud*E.ts, SolcitudComercioE.ts   ← backend payload shapes
  ├─ utils.ts                     ← toNull, shared by all three mappers
  └─ index.ts
```

The hook:

1. Creates the `react-hook-form` instance via `useForm()`, typed against `*FormValues` from `@entities/rit-tramite`.
2. Tracks the current step index and exposes `next()` / `back()`.
3. `next()` calls `trigger(stepFields)` against the field names for the active step, read from `@entities/rit-tramite`'s step config; if validation fails, it does not advance.
4. On submit, calls the mapper (`use*Wizard.utils.ts`) to build a `FormData`, then calls `InsertDataRequest`, then shows the Dialog (success or error).

The form component (in `pages/rit/`) reads `methods`, `step`, `isLastStep`, `labels`, `next`, `back`, `onSubmit`, `isLoading` from the wizard hook (imported from `@processes/rit-tramite`) and indexes into a local `STEP_COMPONENTS` array to render the active step.

### Submission pipeline

`use<Form>Wizard.utils.ts` is the per-trámite mapper. It receives the form values + the `codigo` from `useEntityContext()` (`@entities/municipality`) and builds a `FormData` with the backend's expected keys:

```ts
fd.append('CodigoMunicipio', codigo)
fd.append('IdTipoSolicitud', '3') // 1=inscripción, 2=actualización, 3=cancelación
fd.append('IdTipoDocumento', String(form.tipoDocumento))
// ...
```

File inputs are appended as `ArchivosAdjuntos[i].IdTipoDocumentoAdjunto` / `ArchivosAdjuntos[i].Archivo`, indexed by sorted file field name. Composite fields (`NombreCompleto`, `EstablecimientosComercio`, `ResponsablesLegales`) are serialized per-mapper:

- Cancel: `EstablecimientosComercio` and `ResponsablesLegales` are left empty.
- Inscription / Modification: build legal-representative + optional accountant payloads when `cuentaConContadorRevisor === 'SI'`, and establishment payload when `tieneEstablecimiento === 'SI'`.

### `FORM_MAP` and form switching

`pages/rit/constants/FormMaps.tsx` exposes:

```ts
export const FORM_IDENTITIES = { inscripcion: 'Inscripción RIT', ... };
export const FORM_MAP = {
    inscripcion: () => InscriptionForm,
    actualizacion: () => ModificationForm,
    cancelacion: () => CancelForm,
} as const;
```

The Nav (`@features/switch-tramite`) drives `TabContext.typeForm`; `FormRenderer` (`pages/rit/components/forms/Form/`) reads it and renders the active form via `FORM_MAP`. `FormMaps.tsx` stayed in `pages/rit/` rather than moving with the wizard hooks — it imports the actual `*Form` **components**, which is page-rendering composition, not process logic; unlike the step config/values, this one genuinely belongs where it was.

### Adding a new RIT form variant

1. Create `pages/rit/components/views/<NewForm>/<NewForm>.tsx` and `<newFormSteps>/` with one component per step.
2. Add the step config + values type to `entities/rit-tramite/model/<NewForm>.config.ts` / `<NewForm>Values.ts`, and export them from `entities/rit-tramite/index.ts`.
3. Add the matching `use<NewForm>Wizard.tsx` + `.utils.ts` (+ `.types.ts` if it needs config like `RepLegMock`) to `processes/rit-tramite/`, and export it from `processes/rit-tramite/index.ts`.
4. Register the form in `FORM_IDENTITIES` and `FORM_MAP` (`pages/rit/constants/FormMaps.tsx`), and update the Nav tab list (`features/switch-tramite/TypeForm.ts`) if needed.
5. Export the form and its `*Steps` from `pages/rit/components/views/index.ts`.

### HTTP boundary

All HTTP calls go through the axios instance in `shared/api/http.ts`:

```ts
axios.create({ baseURL: import.meta.env.VITE_API_BASE ?? '/' })
```

The services (`EntityServices` in `entities/municipality/api/`, `DataListMunServices` in `entities/catalog/api/`, `InsertDataRequest` in `processes/rit-tramite/`) return the raw response body typed as `ApiResponseSingle<T>` / `ApiResponse<T>` (`shared/api/`). There is **no runtime validation** of API payloads — the backend contract is trusted, and TypeScript types are the only safety net.

## Why three separate forms

Even though `InscriptionForm`, `ModificationForm`, and `CancelForm` share large portions of structure and inputs, **their logic is kept independent by design**. Future deployments per municipality are expected to require divergent behavior in one specific trámite (different fields, different validation, different copy) without affecting the other two. Keeping the logic physically separate makes those divergences cheap.

When fixing a shared concern (Dialog handling, Loader, common validation), apply the change to all three forms manually. **Do not extract a unified component or an HOC for their logic.** Helper functions (pure utilities) are fine, and so is a shared **visual** shell.

**The visual carcasa (`widgets/wizard-shell/`) is the one thing that _is_ shared**, and this is a deliberate refinement of the rule above, not an exception to it: the three forms had byte-for-byte identical JSX for their fondo/`Header`/`StepperBar`/`TitleStep`/footer, which is presentation, not trámite-specific behavior. `FormProvider` stays outside the widget in each `*Form.tsx` for exactly this reason — the widget doesn't know react-hook-form exists, so a municipality that needs a different shell for one trámite can still just not use it, or pass different props; nothing about sharing the shell couples the three forms' actual logic together.

One concrete case where "share logic" was tempting and got resolved differently instead: `LegalRepresentative`/`Accountant` (`features/`) used to read `useTabContext()` themselves to compute `isModificate` (whether to show "Actualizado" copy on two labels). That's a `features/` file reaching into another `features/` slice, and it was also unnecessary — the step component that renders them (`InscriptionForm`'s vs. `ModificationForm`'s `LegalRepresentativeStep.tsx`) already knows statically which trámite it is, being literally a different file. `isModificate` is now a plain boolean **prop**, hardcoded `false`/`true` at each of the two call sites. Same computed value, zero cross-feature context read.

## ICA — the schema-driven declaration

`pages/ica/` is **not** a hand-written form. It receives the JSON that **Form-Orchestrator** (`../../Form-Orchestrator`, a separate repo in the same workspace) exports and _executes_ it: it renders the steps and fields the JSON declares, runs the chained calculations, validates per screen, builds the `DeclaracionIcaE` payload and submits it.

**The rule that governs every line of it: the consumer may not know anything about ICA that does not come in the JSON.** A hardcoded field name, formula or validation is a bug, not a shortcut — that is exactly the engine that was already reverted once (`0e2fd78`, the `SchemaForm` engine that lived in `shared/forms/`). The only thing legitimately hardcoded is _how the contract is interpreted_, never _what the contract says_.

This is the opposite of RIT by design, and both live in this project on purpose. RIT is three hand-written JSX trámites whose divergence per municipality is cheap because the code is physically separate; ICA is one renderer whose divergence per municipality costs nothing because the _form_ is data.

### Where each piece lives

```
shared/types/formSchema.ts        EL contrato: calco de Form-Orchestrator/src/types/exportForm.ts
shared/types/{catalog,formRuntime,fieldScript,maxDates,groupCheck,scriptRuntime,valores,richText,setup}.ts
                                  los otros tipos que el motor nombra, calcados del mismo origen

shared/lib/form-runtime/          el motor: 23 librerias portadas del simulador de Form-Orchestrator.
                                  React-free, sin store, y sin nada de industria y comercio adentro.
                                  Ejecuta CUALQUIER JSON del contrato.

entities/declaracion-ica/         lo especifico del dominio ICA
  api/FormSchemaServices.ts         GET del JSON (+ su mock, ver abajo)
  api/DeclaracionIcaServices.ts     POST del payload
  api/*.mock.ts                     lo que el backend todavia no expone
  model/DeclaracionIcaE.ts          el tipo del payload
  model/payloadSchema.ts            el arbol del contrato del backend + la coercion de tipos
  model/contextTables.ts            fechas limite + UVT/SMMLV → RuntimeContext

widgets/schema-form/              el renderer: pasos, filas, campos, grupo repetible y modal
                                  introductorio. Generico sobre el contrato.

processes/ica-declaracion/        el flujo: useIcaDeclaracion (puente motor ↔ pantalla) y el
                                  resolutor de catalogos

pages/ica/                        compone WizardShell + schema-form, manejado por el proceso
```

**`widgets/schema-form/` no puede nombrar ICA. Ni un tipo, ni una prop, ni un `if`.** Recibe un modelo ya construido y lo dibuja. Si RIT termina migrando a Form-Orchestrator — que es una posibilidad real — este renderer pasa a ser el motor de formularios de toda la app y los tres trámites de RIT pasan a ser tres JSON. Si al escribir algo aquí aparece la tentación de un caso especial "porque ICA necesita X", ese X pertenece al contrato (y hay que pedirlo en Form-Orchestrator) o a `entities/declaracion-ica`, nunca al renderer.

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

Porque lo difícil no es la capa de estado sino el runtime, y una **bolsa de valores plana** hace mucho más fácil lo que sí es difícil: que un script escriba de vuelta sobre un campo, y que cada repetición de un grupo tenga su propio ámbito (dentro de una actividad `{campo}` es el escalar de _esa_ fila; desde la raíz el mismo nombre es la columna entera como array).

RIT sigue con RHF y no se toca. **Los campos no se comparten entre los dos**: los de `shared/ui/base` están atados a `useController` y son de RIT; los de `widgets/schema-form/ui/` los maneja el runtime. Esa duplicación es la decisión, no un descuido.

Lo único que sí se comparte es la carcasa visual (`widgets/wizard-shell/`), que es exactamente para lo que se separó `FormProvider` hacia afuera.

### Dos trampas de tipos que ya costaron sangre

1. **Los ids de catálogo van como TEXTO, siempre.** Los endpoints devuelven `number`. Las _condiciones_ toleran la diferencia (`looseEquals` normaliza los dos lados), pero la _validación_ no: `coerceValue` no convierte a texto para `select`/`search_select`/`toggle_group`/`radio_group`, así que un id numérico llega crudo a `z.string()` y **reprueba un campo que el contribuyente llenó bien y no tiene forma de corregir**. La conversión va en el adaptador (`processes/ica-declaracion/catalogResolver.ts`), nunca en el control.

2. **Y a la salida, al revés.** El formulario guarda los ids como texto y el contrato del backend declara esas hojas como `number`, así que el payload que arma el motor manda `"2"` donde se espera `2` y System.Text.Json rechazaría la declaración entera. `coerceIcaPayload` (`entities/declaracion-ica/model/payloadSchema.ts`) convierte cada hoja al tipo que declara el contrato. Un valor que no se puede convertir se devuelve **tal cual**, nunca como 0 ni como NaN: que el backend lo rechace es preferible a mandar un número inventado en una declaración tributaria.

### El input numérico no puede ser `type="number"`

Por spec de HTML su valor debe ser un float válido donde el punto es el separador **decimal**: ahí `"1.000"` vale uno y `"1.000,5"` es inválido y deja el campo en blanco. `NumberInput` es `type="text"` + `inputMode="decimal"` + filtro propio. Y **el texto formateado nunca sale del input**: al estado va siempre un `number`. Un `"1.000"` filtrado hasta el payload sería un error de tres órdenes de magnitud, en silencio, en una declaración tributaria.

El redondeo (al millar), los decimales y el recorte de signo corren **al salir del campo**, no mientras se escribe: redondeando en cada tecla, 499 pasaría a 0 apenas se escribe el 4.

### Mocks pendientes de backend

Cada uno en su archivo, anotado con el endpoint que lo reemplaza. **Ninguno impide trabajar; los tres primeros impiden salir a producción.**

| Mock                                            | Reemplaza                                                                              | Qué pasa sin él                                                                                                                                                                                                                                      |
| ----------------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api/catalogos.mock.ts` → `TARIFA_POR_MIL_MOCK` | la columna `tarifaXMil` de `ListaActividadesEconomicas`                                | **El impuesto de cada actividad da 0, y como toda la cadena cuelga de ahí, del renglón 17 al 40 dan cero.** Es un solo número para todas las actividades a propósito: una tabla inventada se leería como datos reales.                               |
| `api/catalogos.mock.ts` → los cuatro catálogos  | endpoints de `tipos_persona`, `periodos_anuales`, `tipos_declaracion`, `tipos_sancion` | Esos campos quedan sin opciones. Ojo con `tipos_persona`: Form-Orchestrator anota que el endpoint sería `ListaTipoPersonaNoConvencional` (consorcio / patrimonio autónomo), que **no** es natural contra jurídica.                                   |
| `api/contextTables.mock.ts`                     | endpoints de fechas máximas de presentación y de UVT/SMMLV                             | La sanción por extemporaneidad (renglón 31) y los intereses de mora (37) no se autoliquidan. El diseño **falla abierto**: sin tabla no hay mora, y el campo queda escribible a mano en vez de mostrar un 0 bloqueado que parece un cálculo ya hecho. |
| `api/FormSchemaServices.mock.ts`                | `GET /CommonApi/FormSchema/{codigo}/{formType}` (**contrato propuesto, sin acordar**)  | —                                                                                                                                                                                                                                                    |
| `api/DeclaracionIcaServices.ts`                 | el endpoint del POST está **propuesto, sin acordar**                                   | —                                                                                                                                                                                                                                                    |

**Los ids de catálogo son contrato compartido y el JSON tiene tres escritos a mano**: `tipo_sancion === "1"` decide si la sanción se autoliquida, `tipo_sancion === "4"` revela la descripción, y `tipo_documento === "2"` es NIT. Si el backend reordena esos catálogos, esas reglas se rompen **en silencio**.

### El arnés (`pnpm verify`)

No hay suite de tests y no la va a haber. Lo que sí hay es un arnés versionado, que es el mismo patrón que usa Form-Orchestrator:

```bash
pnpm verify   # tsc -p scripts/tsconfig.json  +  tsx scripts/verifyRuntime.ts
```

- `scripts/checkContract.ts` no corre: su único trabajo es **compilar**. Comprueba que el tipo calcado del contrato acepta el JSON real. Si falla, el emisor y este consumidor ya se separaron.
- `scripts/verifyRuntime.ts` ejecuta el JSON de ejemplo contra el motor y afirma 88 comprobaciones: la base gravable, el impuesto por actividad, la suma de la columna del grupo, la cadena 33/34 → 35 → 38 con saldo a cargo y a favor, el dígito de verificación por regla (también con el NIT escrito con puntos), el check del grupo, `visibleWhen`, `zodSchemaWhen`, los adaptadores de catálogo, la coerción del payload, `projectMeta.requires`, y sobre un formulario mínimo armado ahí mismo: fechas con formato y rango, conceptos, rutas reservadas y pasos ocultos.

**Correrlo después de tocar el motor, el contrato o los adaptadores.** Los importes de los escenarios son múltiplos de 1000 a propósito: todos los renglones de plata declaran `rounding`, que aproxima al millar, así que con importes redondos el resultado esperado se puede escribir a mano.

**`formSchema.mock.json` es el ICA de fábrica del maketador**, regenerado el 2026-11-30 con `buildIcaExport()` de `Form-Orchestrator/tests/helpers/runtimeHarness.ts` (ahora `apps/form-maker` del monorepo Dashboard-Gestor-Pagos). Para volver a sincronizar: exportarlo de nuevo, reemplazar el mock, `pnpm verify`.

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

`/ICA` se carga con `lazy` + `Suspense` (`app/router/Routes.tsx`): el motor, `zod`, el renderer y el proceso viajan en el chunk de ICA (~332 kB) y no en el inicial, que quien entra a `/RIT` no tiene por qué pagar. El mock del JSON entra por `import()` dinámico dentro del servicio, así que sus ~87 kB quedan en un chunk aparte (~50 kB minificado) que desaparece solo el día que exista el endpoint.

## Key constraints

- `noUnusedLocals` and `noUnusedParameters` are enforced — the build will fail on unused declarations.
- Tailwind CSS v4 (not v3) — no `tailwind.config.js`; configuration lives in CSS via `@theme`.
- `OptimizedSelect` (`entities/activity/ui/OptimizedSelect/`) uses `react-window` virtualization (**`react-select` + `react-window`**, not `rc-select` — `rc-select` and `react-widgets` are both declared in `package.json` with zero consumers anywhere in `src/`, pre-existing dead dependencies). Do not replace with a native `<select>` for the large activity list (1000+ options).
- Multi-tenancy is driven by the `?c=<codigoMunicipio>` query string; the value will be encrypted in the future, so do not encode it into hardcoded URLs.
- **A cross-layer import must use the layer alias (`@shared/...`, `@entities/...`, ...), never the bare `@/...`.** the ESLint boundary rules reject `@/...` imports.
- **A same-slice import must be relative, never the full alias path.** `pnpm lint` treats `@pages/rit/foo` written from inside `pages/rit/bar` the same as a genuine cross-layer violation — the fix is always a relative path, never an override exception.
- **Nothing about ICA may be hardcoded outside its JSON** — not a field name, not a formula, not a step. That is the mistake the reverted `SchemaForm` engine (`0e2fd78`) already made once.
- **`shared/types/formSchema.ts` is a calque, not a redaction.** It is copied from `Form-Orchestrator/src/types/exportForm.ts`; when the emitter changes, re-copy it. Re-typing it by hand is how the two definitions drift apart without anything warning.
