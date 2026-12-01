/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL de FormMaker; sin ella se usa la de desarrollo local. */
  readonly VITE_FORM_BUILDER_URL?: string
  /** URL del consumidor (declaración del contribuyente); sin ella se usa la de desarrollo local. */
  readonly VITE_TAXPAYER_PORTAL_URL?: string
  /** Orígenes que pueden hablarle al puente local, separados por comas; sin ella, FormMaker y el consumidor en local. */
  readonly VITE_PUENTE_ORIGENES?: string
}
