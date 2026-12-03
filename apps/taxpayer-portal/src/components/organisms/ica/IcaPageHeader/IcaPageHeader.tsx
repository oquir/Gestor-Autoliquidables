import { memo } from 'react'
import { Banner } from '../../../atoms'

// El encabezado de la pagina de ICA: copy propio (Title nombra los tres tramites de RIT) y el
// Banner. Va aparte y con memo porque la carcasa se redibuja con cada tecla (envuelve al
// formulario) y el encabezado no tiene por que (docs/Rendimiento.md).
const IcaPageHeader = () => (
  <header className="flex flex-col items-center gap-5">
    <div className="text-center">
      <h1 className="text-3xl font-medium tracking-wide text-gray-800">SECRETARÍA DE HACIENDA</h1>
      <p className="text-xl text-gray-600">
        Declaración privada <br /> del Impuesto de Industria y Comercio
      </p>
    </div>
    <Banner />
  </header>
)

export default memo(IcaPageHeader)
