/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL de la pagina puente.html del dashboard; sin ella, http://localhost:5173/puente.html. */
  readonly VITE_PUENTE_URL?: string
}
