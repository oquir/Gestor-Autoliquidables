import type { IcaDeclaracionApi } from '../../../../hooks/useIcaDeclaracion/useIcaDeclaracion.types'

type Props = Pick<IcaDeclaracionApi, 'origen' | 'publicacion'>

const FECHA = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' })

// Dice de dónde salió el formulario que se está llenando: sin backend, lo publica FormMaker y esta
// línea es lo que deja ver, al recargar, que ya es la versión nueva. Discreta a propósito.
const IcaFormOrigin = ({ origen, publicacion }: Props) => {
  if (origen === 'publicado' && publicacion) {
    return (
      <p className="text-center text-xs text-slate-500">
        Formulario publicado por el municipio · versión {publicacion.version} ·{' '}
        {FECHA.format(new Date(publicacion.publicadoEn))}
      </p>
    )
  }

  if (origen === 'ejemplo') {
    return (
      <p className="text-center text-xs text-slate-500">
        Formulario de ejemplo: no hay uno publicado desde FormMaker para este municipio (o el
        dashboard, que los guarda, no está corriendo).
      </p>
    )
  }

  return null
}

export default IcaFormOrigin
