# FrontAutoliquidable

React 19 + TypeScript + Vite. Provee los formularios web multi-paso de RIT (registro/inscripción/trámite) e ICA (impuesto de industria y comercio) para la gestión tributaria municipal.

## Arquitectura

`src/` sigue Feature-Sliced Design, en siete capas (cada una solo puede importar de las que estén estrictamente por debajo):

```
src/
  app/          bootstrap: composición de providers, router, entry point, estilos globales
  pages/        pantallas completas — rit/, ica/, not-found/
  processes/    flujos de negocio multi-paso — rit-tramite/ (los tres wizards), ica-declaracion/
  widgets/      bloques compuestos reutilizados por mas de una pagina
  features/     una interaccion de usuario que entrega valor por si sola
  entities/     modelo de dominio (forma de datos + su UI/logica asociada)
  shared/       agnostico de negocio: UI kit, hooks/libs genericos, cliente api, config
```

Las dos aplicaciones que viven aquí son de naturaleza opuesta y eso es deliberado: **RIT** son tres trámites de JSX escrito a mano, e **ICA** es un consumidor del JSON que produce Form-Orchestrator — cero campos hardcodeados, la estructura llega en runtime. Ver `CLAUDE.md`.

La regla de capas se hace cumplir con ESLint (`no-restricted-imports` por capa en el `eslint.config.js` de la raíz), no solo por convención — `pnpm lint` falla ante una violación real. Ver `CLAUDE.md` para la arquitectura completa (qué vive en cada capa, la jerarquía de rutas/contextos, estructura de los formularios de RIT, wizards, mapeo de payloads, y las decisiones de diseño ya asentadas).

## Comandos

```bash
pnpm install    # instalar dependencias
pnpm dev        # servidor de desarrollo con HMR en localhost:5173
pnpm build      # type-check (tsc -b) + build de producción → dist/
pnpm lint       # ESLint + chequeo de Prettier
pnpm lint:fix   # ESLint --fix + Prettier --write
pnpm format     # Prettier --write
pnpm preview    # sirve el build de producción localmente
pnpm verify     # solo ICA: typecheck del contrato + arnés del motor
```

Gestor de paquetes: **pnpm** (versión fijada por `devEngines` en la raíz del monorepo). Linter y formateador: **ESLint + Prettier**, con la configuración de la raíz. No hay suite de tests y no la va a haber; para el motor de ICA hay un arnés versionado (`pnpm verify`).
