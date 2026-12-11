// Declaraciones: llevan vencimientos y diseno de PDF.
export type DeclarationFormType =
  'industria_comercio' | 'retencion_industria_comercio' | 'autorretencion'

// Un formulario por tramite del RIT: cada municipio publica los tres por separado (la clave del
// puente es municipio:formType).
export type RitFormType = 'rit_inscripcion' | 'rit_actualizacion' | 'rit_cancelacion'

export type FormType = DeclarationFormType | RitFormType

export interface FormTypeOption<T extends FormType = FormType> {
  value: T
  label: string
  description: string
}

export interface SetupConfig {
  isComplete: boolean
  formType: FormType | null
  hasIntroModal: boolean
  introModalSteps: number
}
