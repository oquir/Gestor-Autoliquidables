// Un item de archivosAdjuntos del RIT. Nombres en espanol: es el contrato con el backend.
// archivo lleva el nombre; el binario viaja aparte (multipart), como el concepto archivo.
export interface AdjuntoPayload {
  idTipoDocumentoAdjunto: number
  archivo: string
}
