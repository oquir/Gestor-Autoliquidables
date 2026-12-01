import { defineConfig } from 'vitest/config'

// Lógica pura sobre un IndexedDB falso: el puente real (iframe + postMessage) se prueba a mano en el
// navegador, no aquí.
export default defineConfig({
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
})
