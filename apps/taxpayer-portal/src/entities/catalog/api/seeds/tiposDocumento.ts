import type { DocumentDto } from '../../../document-type/model/DocumentDto'

// Los ids "1" y "2" son contrato con el formulario: el JSON del maketador decide con
// `tipo_documento === "2"` que es un NIT (y calcula el dígito de verificación). No se reordenan.
export const TIPOS_DOCUMENTO_SEMILLA: DocumentDto[] = [
  { idTipoDocumento: 1, tipoDocumento: 'Cédula de ciudadanía' },
  { idTipoDocumento: 2, tipoDocumento: 'NIT' },
  { idTipoDocumento: 3, tipoDocumento: 'Cédula de extranjería' },
  { idTipoDocumento: 4, tipoDocumento: 'Pasaporte' },
  { idTipoDocumento: 5, tipoDocumento: 'Tarjeta de identidad' },
]
