// Solo la rama de texto de buildSchemaFor mete pattern; en estos tipos una regex rota no viaja.
export const TYPES_WITHOUT_PATTERN: string[] = ['number', 'calculated', 'checkbox', 'file', 'date']

export const PRELUDE_WHERE: string = 'Script del formulario'

export const SCRIPT_SUBJECT: string = 'El script'

export const UNNAMED_LABEL: string = 'sin nombre'

export const PRELUDE_READS_FIELDS_MESSAGE: string =
  'El script del formulario no puede leer campos, y lee:'

export const UNKNOWN_REFS_HINT: string =
  'Si el campo se borró o cambió de nombre, hay que corregir la referencia.'

export const INVALID_PATTERN_MESSAGE: string = 'La expresión regular no es válida:'

export const INVALID_OVERRIDE_PATTERN_MESSAGE: string =
  'La expresión regular de una validación condicional no es válida:'

export const INVALID_CONDITION_PATTERN_MESSAGE: string =
  'Una condición usa una expresión regular inválida:'

export const ORPHAN_MAPPING_MESSAGE: string =
  'Está mapeado a una ruta que no existe en el contrato:'

export const RESERVED_MAPPING_MESSAGE: string =
  'Está mapeado a una ruta con un nombre reservado de JavaScript:'

export const HOST_MAPPING_MESSAGE: string =
  'Está mapeado a una hoja que llena el aplicativo receptor:'

export const INVALID_CONCEPT_ID_MESSAGE: string =
  'Se envía como concepto pero no tiene un idConcepto válido (un entero positivo).'

export const DUPLICATE_CONCEPT_ID_MESSAGE: string = 'Otro campo usa el mismo idConcepto:'

export const CONCEPT_IN_GROUP_MESSAGE: string =
  'Un concepto no puede vivir dentro de un grupo repetible: la lista de conceptos lo ignoraría.'

export const CONCEPT_IN_RIT_MESSAGE: string =
  'Se envía como concepto, pero el RIT no recibe conceptos: pásalo a Contrato, Adjunto o Excluido.'

export const ATTACHMENT_IN_DECLARATION_MESSAGE: string =
  'Se envía como adjunto, pero solo los formularios del RIT tienen adjuntos.'

export const ATTACHMENT_NOT_FILE_MESSAGE: string =
  'Se envía como adjunto pero no es un campo Archivo.'

export const INVALID_ATTACHMENT_ID_MESSAGE: string =
  'Se envía como adjunto pero no tiene un idTipoDocumentoAdjunto válido (un entero positivo).'

export const DUPLICATE_ATTACHMENT_ID_MESSAGE: string =
  'Otro campo usa el mismo idTipoDocumentoAdjunto:'

export const ATTACHMENT_IN_GROUP_MESSAGE: string =
  'Un adjunto no puede vivir dentro de un grupo repetible: la lista de adjuntos lo ignoraría.'

export const RIT_FORM_WHERE: string = 'Formulario del RIT'

export const RIT_NO_ATTACHMENTS_MESSAGE: string =
  'Ningún campo Archivo se envía como adjunto, y el backend rechaza una solicitud sin adjuntos.'

export const RIT_NO_RESPONSABLES_MESSAGE: string =
  'Ningún grupo repetible va a responsablesLegales, y el backend rechaza una solicitud sin responsable legal.'

export const RIT_RESPONSABLES_OPTIONAL_MESSAGE: string =
  'El grupo de responsablesLegales permite cero repeticiones, y el backend rechaza una solicitud sin responsable legal: pon el mínimo en 1.'

export const CYCLE_MESSAGE: string = 'Ciclo entre campos:'

export const UNSUPPORTED_CSS_MESSAGE: string =
  'El CSS tiene declaraciones que el navegador no reconoce:'

export const UNSUPPORTED_TOOLTIP_CSS_MESSAGE: string =
  'El CSS del tooltip tiene declaraciones que el navegador no reconoce:'
