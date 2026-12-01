/**
 * Quién puede hablarle al puente: FormMaker y el consumidor, en local. Para otros orígenes (el
 * despliegue de la demo) se pasa `VITE_PUENTE_ORIGENES` separado por comas.
 */
export const PUENTE_ORIGENES_PERMITIDOS: string[] = (
  import.meta.env.VITE_PUENTE_ORIGENES ?? 'http://localhost:5174,http://localhost:5175'
)
  .split(',')
  .map((origen: string) => origen.trim())
  .filter((origen: string) => origen !== '')
