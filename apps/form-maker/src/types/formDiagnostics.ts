import type { FormStep, IntroModalStep } from './formStructure'
import type { CanvasTarget } from './placement'
import type { FormType } from './setup'
import type { SidebarTab } from './ui'

// error bloquea la exportacion; warning solo informa, porque puede ser a proposito.
export type ProblemSeverity = 'error' | 'warning'

// A donde lleva "Ir": el lienzo y, para un campo, el panel donde se corrige.
export type ProblemTarget =
  | { kind: 'field'; fieldId: string; canvas: CanvasTarget; tab: SidebarTab }
  | { kind: 'row'; rowId: string; canvas: CanvasTarget }
  | { kind: 'group'; groupId: string; canvas: CanvasTarget }
  | { kind: 'prelude' }
  // Lo que es del formulario entero y no de un campo (un RIT sin adjuntos): abre la vista Payload.
  | { kind: 'payload' }

export interface FormProblem {
  id: string
  severity: ProblemSeverity
  // Como se lee en la lista (el campo con su nombre tecnico).
  where: string
  message: string
  target: ProblemTarget
}

export interface DiagnoseFormInput {
  formSteps: FormStep[]
  introSteps: IntroModalStep[]
  formScript: string
  // Elige el contrato y los destinos validos. Sin tipo, el del ICA.
  formType?: FormType | null
}
