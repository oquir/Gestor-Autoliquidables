// Lo que responde la API a una subida (hoy la peticion falsa de lib/fakeApi).
export interface FakeApiResponse {
  uploadedAt: string
  // Tamano del cuerpo enviado.
  bytes: number
}

export interface FormUploadResult extends FakeApiResponse {
  formId: string
  // 'publicado': quedo en el puente del dashboard y el consumidor ya lo ve. 'simulado': el dashboard
  // no respondio y la subida fue la peticion falsa; nada se guardo.
  mode: 'publicado' | 'simulado'
  // Municipio al que se publico (el de ?municipio= o el de la demo).
  codigoMunicipio: string
  // Solo si se publico: cuantas veces se ha publicado este municipio e impuesto.
  version?: number
}

export interface PdfUploadResult extends FakeApiResponse {
  fileName: string
  version: number
}
