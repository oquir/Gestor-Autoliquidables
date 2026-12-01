// Contrato del puente: lo que se guarda y las operaciones que ofrece. Los formularios y las
// declaraciones viajan como `unknown`: el puente no sabe qué hay dentro (FormExport, DeclaracionIcaE).

export interface FormularioPublicado {
  // `${codigoMunicipio}:${impuesto}`
  clave: string
  codigoMunicipio: string
  impuesto: string
  formulario: unknown
  // ISO 8601
  publicadoEn: string
  // Empieza en 1 y sube con cada publicación de la misma clave.
  version: number
}

export interface MunicipioPuente {
  // Código DANE: es lo que viaja en ?c= y ?municipio=
  daneCode: string
  name: string
  department: string
  // Color de marca en hexadecimal; el consumidor arma su paleta con él.
  color: string
}

export interface DeclaracionGuardada {
  id: string
  codigoMunicipio: string
  impuesto: string
  payload: unknown
  // ISO 8601
  enviadaEn: string
}

export interface Operaciones {
  publicarFormulario(entrada: {
    codigoMunicipio: string
    impuesto: string
    formulario: unknown
  }): Promise<FormularioPublicado>
  leerFormulario(codigoMunicipio: string, impuesto: string): Promise<FormularioPublicado | null>
  listarFormularios(): Promise<FormularioPublicado[]>
  guardarMunicipios(municipios: MunicipioPuente[]): Promise<void>
  leerMunicipio(daneCode: string): Promise<MunicipioPuente | null>
  guardarDeclaracion(entrada: {
    codigoMunicipio: string
    impuesto: string
    payload: unknown
  }): Promise<DeclaracionGuardada>
  listarDeclaraciones(): Promise<DeclaracionGuardada[]>
}

export type NombreOperacion = keyof Operaciones

export interface SolicitudPuente {
  canal: 'puente-local'
  id: string
  op: NombreOperacion
  args: unknown[]
}

export type RespuestaPuente =
  | { canal: 'puente-local'; id: string; ok: true; result: unknown }
  | { canal: 'puente-local'; id: string; ok: false; error: string }
