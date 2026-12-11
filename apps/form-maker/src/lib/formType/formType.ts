import type { FormType, RitFormType } from '../../types/setup'

// Que familia es un formType: las declaraciones llevan vencimientos y PDF; los tramites del RIT
// son solicitudes que se llenan y se envian, sin ninguno de los dos.

const RIT_FORM_TYPE_VALUES: ReadonlySet<FormType> = new Set<FormType>([
  'rit_inscripcion',
  'rit_actualizacion',
  'rit_cancelacion',
])

export function isRitFormType(formType: FormType | null): formType is RitFormType {
  return formType !== null && RIT_FORM_TYPE_VALUES.has(formType)
}

// Sin tipo se sigue ofreciendo, como antes del RIT: el disenador avisa que falta el impuesto.
export function hasPdfDesign(formType: FormType | null): boolean {
  return !isRitFormType(formType)
}
