import { iniciarAnfitrion } from '@autoliquidables/puente-local/anfitrion'
import { PUENTE_ORIGENES_PERMITIDOS } from './constants/puente'

// Entrada de /puente.html. El puerto es parte del origen, así que sin este puente FormMaker (5174) y
// el consumidor (5175) no verían la IndexedDB del dashboard (5173): ellos le hablan por mensajes y
// esta página, que sí es del origen del dashboard, abre la base compartida.
iniciarAnfitrion({ origenesPermitidos: PUENTE_ORIGENES_PERMITIDOS })
