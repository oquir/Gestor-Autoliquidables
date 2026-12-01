// Configuracion de ESLint compartida por las apps del monorepo. El formato lo decide Prettier;
// eslint-config-prettier apaga las reglas de estilo que chocarian con el.
import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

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
  // Reglas nuevas de react-hooks 7 (compilador de React) que Biome no tenia: avisan, no bloquean,
  // hasta revisar esos efectos y refs uno por uno (useIcaDeclaracion, useEntity, SearchSelect...).
  {
    files: ['apps/taxpayer-portal/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/refs': 'warn',
    },
  },
  prettier,
])
