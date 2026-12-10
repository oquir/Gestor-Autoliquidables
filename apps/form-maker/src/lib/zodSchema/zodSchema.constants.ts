// AAAA-MM-DD (o con THH:mm) sin huso. Regex y no z.iso.date(): z.iso no existe antes de Zod 4 en el
// consumidor.
export const DATE_VALUE_PATTERN: string = '^\\d{4}-\\d{2}-\\d{2}$'

export const DATETIME_VALUE_PATTERN: string = '^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}(:\\d{2})?$'

export const DATE_VALUE_MESSAGE: string = 'Fecha inválida'

export const DATETIME_VALUE_MESSAGE: string = 'Fecha y hora inválidas'

export const RANGE_START_MISSING: string = 'Falta la fecha inicial'

export const RANGE_START_INVALID: string = 'Fecha inicial inválida'

export const RANGE_END_MISSING: string = 'Falta la fecha final'

export const RANGE_END_INVALID: string = 'Fecha final inválida'

export const RANGE_ORDER_MESSAGE: string = 'La fecha final no puede ser anterior a la inicial'

// Lo que dice un campo obligatorio vacio. Sin esto Zod decia "Invalid input: expected string,
// received undefined", en ingles y el lector de pantalla lo leia asi.
export const REQUIRED_MESSAGE: string = 'Este campo es obligatorio'

export const REQUIRED_CHOICE_MESSAGE: string = 'Elige al menos una opción'

export const INVALID_OPTION_MESSAGE: string = 'Opción inválida'
export const INVALID_NUMBER_MESSAGE: string = 'Debe ser un número válido'
export const INVALID_STRING_MESSAGE: string = 'Texto inválido'
export const INVALID_FILE_MESSAGE: string = 'Archivo inválido'
export const DEFAULT_PATTERN_MESSAGE: string = 'Formato inválido'

export const minLengthMessage = (min: number): string =>
  `Mínimo ${min} ${min === 1 ? 'carácter' : 'caracteres'}`

export const maxLengthMessage = (max: number): string =>
  `Máximo ${max} ${max === 1 ? 'carácter' : 'caracteres'}`

export const minNumberMessage = (min: number): string => `El valor mínimo es ${min}`
export const maxNumberMessage = (max: number): string => `El valor máximo es ${max}`

export const minItemsMessage = (min: number): string =>
  `Mínimo ${min} ${min === 1 ? 'elemento' : 'elementos'}`

export const maxItemsMessage = (max: number): string =>
  `Máximo ${max} ${max === 1 ? 'elemento' : 'elementos'}`
