import type { DeclarationFormType, FormTypeOption, RitFormType } from '../types'

export const DECLARATION_FORM_TYPES: FormTypeOption<DeclarationFormType>[] = [
  {
    value: 'industria_comercio',
    label: 'Industria y Comercio',
    description: 'Plantilla base lista: 8 pasos y 2 pasos de modal introductorio.',
  },
  {
    value: 'retencion_industria_comercio',
    label: 'Retención de Industria y Comercio',
    description: 'Empieza desde un lienzo en blanco.',
  },
  {
    value: 'autorretencion',
    label: 'Autorretención',
    description: 'Empieza desde un lienzo en blanco.',
  },
]

export const RIT_FORM_TYPES: FormTypeOption<RitFormType>[] = [
  {
    value: 'rit_inscripcion',
    label: 'RIT · Inscripción',
    description: 'El contribuyente se registra en el municipio.',
  },
  {
    value: 'rit_actualizacion',
    label: 'RIT · Actualización',
    description: 'El contribuyente inscrito cambia sus datos.',
  },
  {
    value: 'rit_cancelacion',
    label: 'RIT · Cancelación',
    description: 'El contribuyente se da de baja del registro.',
  },
]

// Todas: para buscar la etiqueta de un formType guardado.
export const FORM_TYPES: FormTypeOption[] = [...DECLARATION_FORM_TYPES, ...RIT_FORM_TYPES]

// La tarjeta unica del primer paso del asistente; el tramite se elige despues.
export const RIT_CARD: { label: string; description: string } = {
  label: 'Registro de Información Tributaria (RIT)',
  description: 'Inscripción, actualización o cancelación del registro.',
}

// IdTipoSolicitud del backend: no es un campo del formulario, lo pone el aplicativo receptor segun
// el formulario que cargo.
export const RIT_TIPO_SOLICITUD: Record<RitFormType, number> = {
  rit_inscripcion: 1,
  rit_actualizacion: 2,
  rit_cancelacion: 3,
}
