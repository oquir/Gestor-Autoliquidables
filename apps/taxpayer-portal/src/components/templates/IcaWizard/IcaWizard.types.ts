import type { IcaDeclaracionApi } from '../../../hooks/useIcaDeclaracion/useIcaDeclaracion.types'
import type { ThemePalette } from '../../../types'

// Todo lo de la pantalla menos la api del formulario (schema), que es nueva con cada tecla y llega
// por contexto. Estas no cambian al escribir, y por eso el memo de IcaWizard puede saltarse la carcasa.
export type IcaWizardProps = Pick<
  IcaDeclaracionApi,
  | 'origen'
  | 'publicacion'
  | 'introOpen'
  | 'introStep'
  | 'introCount'
  | 'nextIntro'
  | 'backIntro'
  | 'step'
  | 'labels'
  | 'isLastStep'
  | 'isLoading'
  | 'next'
  | 'back'
  | 'submit'
> & {
  identity: string
  colors: ThemePalette
}
