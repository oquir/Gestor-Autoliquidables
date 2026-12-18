import type { FormPreviewApi } from '../../../../types'

export interface PreviewFormProps {
  preview: FormPreviewApi
  inspect?: boolean
  freeNavigation: boolean
}

// Pedido de llevar el foco al primer error, despues del render que lo muestra. attempt cambia en
// cada intento: dos intentos seguidos sin avanzar vuelven a mover el foco.
export interface ErrorFocusRequest {
  scope: 'intro' | 'step'
  attempt: number
}
