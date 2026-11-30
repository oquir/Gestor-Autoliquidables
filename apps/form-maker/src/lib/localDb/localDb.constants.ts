export const LOCAL_DB_NAME: string = 'formmaker'

export const LOCAL_DB_VERSION: number = 1

// Un solo object store sin keyPath: la clave es el nombre de siempre y el valor, el objeto.
export const LOCAL_DB_STORE: string = 'kv'

// Safari a veces deja el open colgado (modo privado, perfil roto): pasado esto se cae al respaldo.
export const LOCAL_DB_OPEN_TIMEOUT_MS: number = 4000

// Marca dentro del mismo store: la copia desde localStorage ya se hizo y no se repite.
export const LEGACY_COPIED_KEY: string = 'formmaker-meta-legacy-copied'
