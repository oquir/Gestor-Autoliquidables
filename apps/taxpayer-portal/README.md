# taxpayer-portal (Portal del Contribuyente)

La pantalla donde el contribuyente declara el **ICA** (impuesto de industria y comercio). React 19 + TypeScript + Vite + Tailwind v4.

No tiene campos escritos a mano: carga el formulario que **FormMaker** publica para el municipio y lo ejecuta (dibuja los pasos, calcula, valida y arma la declaración). Funciona **sin backend**: el municipio, el formulario publicado y las declaraciones pasan por el puente local (`packages/puente-local`) y los catálogos salen de semillas.

## Cómo se ve funcionando

Con las tres apps encendidas (`pnpm dev` en la raíz), desde el dashboard: **Municipios → Formularios → Abrir declaración**. Eso abre `http://localhost:5175/ICA?c=<código DANE>`.

- Si FormMaker publicó un formulario para ese municipio, la pantalla lo dice ("Formulario publicado por el municipio · versión N") y **recargar** basta para ver una versión nueva.
- Si no hay uno, o el dashboard está apagado, usa el ICA de fábrica y avisa que es de ejemplo.
- Al enviar, la declaración queda en la base compartida del dashboard. Con el dashboard apagado avisa que no pudo guardarla.

## Arquitectura

`src/` sigue Feature-Sliced Design (cada capa solo importa de las de abajo):

```
src/
  app/          arranque: providers, router, estilos
  pages/        pantallas completas — ica/, not-found/
  processes/    la declaración de ICA (useIcaDeclaracion)
  widgets/      schema-form (el renderer del JSON), wizard-shell, page-shell
  entities/     municipio, catálogos, y lo específico de ICA
  shared/       el motor (lib/form-runtime), el contrato (types), UI, el cliente del puente
```

La regla de capas la hace cumplir ESLint (`no-restricted-imports` en el `eslint.config.js` de la raíz). Todo el detalle (qué vive dónde, el contrato, el puente y las semillas, el arnés) está en [`CLAUDE.md`](CLAUDE.md).

## Comandos

```bash
pnpm dev        # servidor de desarrollo en localhost:5175 (puerto fijo)
pnpm build      # tsc -b + build de producción → dist/
pnpm lint       # ESLint + chequeo de Prettier
pnpm lint:fix   # ESLint --fix + Prettier --write
pnpm format     # Prettier --write
pnpm preview    # sirve el build en el mismo puerto
pnpm verify     # typecheck del contrato + arnés del motor (88 comprobaciones)
```

pnpm (versión fijada por `devEngines` en la raíz). No hay suite de tests; el motor tiene `pnpm verify`.
