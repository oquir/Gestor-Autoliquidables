// Configuracion de ESLint compartida por las apps del monorepo. El formato lo decide Prettier;
// eslint-config-prettier apaga las reglas de estilo que chocarian con el.
import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// Reglas de capas (FSD) de front-autoliquidable. Cada capa solo importa de las de abajo, y entre capas
// se usa el alias de la capa (@shared/...), nunca el generico @/... . Dentro de un mismo slice, rutas
// relativas: el alias de su propia capa se cuenta como cross-import.
const CAPAS = {
  processes: ['@app/**', '@pages/**', '@processes/**'],
  pages: ['@app/**', '@pages/**'],
  widgets: ['@app/**', '@processes/**', '@pages/**', '@widgets/**'],
  features: ['@app/**', '@processes/**', '@pages/**', '@widgets/**', '@features/**'],
  entities: [
    '@app/**',
    '@processes/**',
    '@pages/**',
    '@widgets/**',
    '@features/**',
    '@entities/**',
  ],
  shared: ['@app/**', '@processes/**', '@pages/**', '@widgets/**', '@features/**', '@entities/**'],
}

const MENSAJES = {
  processes:
    'FSD: processes no puede importar de app/ ni de pages/ ni de otro slice de processes/.',
  pages:
    'FSD: pages no puede importar de app/ ni de otra pagina; dentro de su slice usa rutas relativas. Si puede componer processes.',
  widgets:
    'FSD: widgets no puede importar de app/, processes/ ni pages/ ni de otro slice de widgets/.',
  features: 'FSD: features no puede importar de capas superiores ni de otra feature.',
  entities: 'FSD: entities solo puede importar de shared/; dentro de su slice usa rutas relativas.',
  shared: 'FSD: shared es la capa mas baja, no puede importar de ninguna capa superior.',
}

const reglasDeCapas = Object.entries(CAPAS).map(([capa, grupo]) => ({
  files: [`apps/front-autoliquidable/src/${capa}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          { group: grupo, message: MENSAJES[capa] },
          {
            group: ['@/**'],
            message: 'Entre capas usa el alias de la capa (@shared/..., @entities/...), no @/... .',
          },
        ],
      },
    ],
  },
}))

export default defineConfig([
  globalIgnores(['**/dist', '**/node_modules']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  ...reglasDeCapas,
  // El catalogo lee el municipio (su codigo) para saber que pedir: unica entidad que puede importar de otra.
  {
    files: ['apps/front-autoliquidable/src/entities/catalog/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@app/**', '@processes/**', '@pages/**', '@widgets/**', '@features/**'],
              message: MENSAJES.entities,
            },
            { group: ['@/**'], message: 'Entre capas usa el alias de la capa, no @/... .' },
          ],
        },
      ],
    },
  },
  // Reglas nuevas de react-hooks 7 (compilador de React) que Biome no tenia: avisan, no bloquean,
  // hasta revisar esos efectos y refs uno por uno (useIcaDeclaracion, useEntity, SearchSelect...).
  {
    files: ['apps/front-autoliquidable/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/refs': 'warn',
    },
  },
  prettier,
])
