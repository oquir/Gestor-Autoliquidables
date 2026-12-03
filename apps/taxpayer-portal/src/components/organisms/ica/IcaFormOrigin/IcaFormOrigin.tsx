import { memo } from 'react'
import { FECHA } from './IcaFormOrigin.constants'
import type { IcaFormOriginProps } from './IcaFormOrigin.types'

// Dice de dónde salió el formulario que se está llenando: sin backend, lo publica FormMaker y esta
// línea es lo que deja ver, al recargar, que ya es la versión nueva. Discreta a propósito.
// Con memo: el origen no cambia al escribir.
const IcaFormOrigin = ({ origen, publicacion }: IcaFormOriginProps) => {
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

export default memo(IcaFormOrigin)
