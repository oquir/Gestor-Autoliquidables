import { IcaPageHeader } from '../../organisms'
import type { IcaPageShellProps } from './IcaPageShell.types'

// La carcasa de ICA: max-w-5xl para que el stepper de 8 pasos (826 px) quepa con sus etiquetas. El
// encabezado va aparte con memo: no se vuelve a dibujar cuando cambia lo de adentro.
const IcaPageShell = ({ children }: IcaPageShellProps) => (
  <div className="min-h-screen bg-gray-25">
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8">
      <IcaPageHeader />
      <main>{children}</main>
    </div>
  </div>
)

export default IcaPageShell
