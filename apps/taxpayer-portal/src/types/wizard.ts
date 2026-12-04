export type WizardStepLabel = {
  primary: string
  secondary?: string
}

// Lo que paso al pedir avanzar (calco de PreviewAdvanceOutcome del simulador de FormMaker).
// blocked lleva cuantas cosas faltan por corregir; closed es terminar el modal de entrada y
// submitted, un envio que paso la validacion.
export type StepAdvanceOutcome =
  | { kind: 'moved' }
  | { kind: 'closed' }
  | { kind: 'submitted' }
  | { kind: 'blocked'; errorCount: number }
