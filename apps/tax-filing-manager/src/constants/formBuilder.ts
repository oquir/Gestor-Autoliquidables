/** Dónde corre FormMaker. En local, el puerto fijo de su vite.config.ts. */
export const FORM_BUILDER_URL: string =
  import.meta.env.VITE_FORM_BUILDER_URL ?? 'http://localhost:5174'

/** Dónde corre el consumidor (la declaración del contribuyente). En local, el puerto fijo de su vite.config.ts. */
export const AUTOLIQUIDABLE_URL: string =
  import.meta.env.VITE_AUTOLIQUIDABLE_URL ?? 'http://localhost:5175'
