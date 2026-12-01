import { crearCliente } from '@autoliquidables/puente-local'

// El único canal con el resto del monorepo: el dashboard guarda lo compartido (municipios,
// formularios publicados, declaraciones) y esta app le habla por su página puente.html. Si el
// dashboard no corre, cada servicio cae a su respaldo local (ver las semillas de cada entidad).
export const puente = crearCliente({ url: import.meta.env.VITE_PUENTE_URL })
