// El payload de la declaracion, calcado de Form-Orchestrator/src/constants/payloadSchema.ts; todas las hojas opcionales porque el JSON decide cuales viajan.

export interface ContribuyenteE {
    // La pone el front al enviar, no el formulario: sale del ?c= de la URL.
    codigoMunicipio?: string;
    idTipoDocumento?: number;
    idTipoPersona?: number;
    numeroDocumento?: string;
    digitoVerificacion?: number;
    primerNombre?: string;
    segundoNombre?: string;
    primerApellido?: string;
    segundoApellido?: string;
    nombreCompleto?: string;
    idCiudad?: number;
    direccion?: string;
    correo?: string;
    telefono?: string;
    numeroEstablecimiento?: number;
    idClasificacionMunicipio?: number;
}

export interface BaseGravableE {
    totalIngresosNacionales?: number;
    ingresosFueraMunicipio?: number;
    totalIngresosOrdinarios?: number;
    ingresosDevolucionesDescuentos?: number;
    ingresosExportaciones?: number;
    ingresosVentaActivos?: number;
    ingresosExcluidosNoGravados?: number;
    ingresosExentosMunicipio?: number;
    totalIngresosGravables?: number;
}

export interface ActividadDeclaradaE {
    // La asigna el backend al crear la declaracion.
    idDeclaracion?: number;
    idActividad?: number;
    ingresoGravado?: number;
    tarifaXMil?: number;
    valorImpuestoActividad?: number;
}

export interface ImpuestoACargoE {
    impuestoAvisosTableros?: number;
    pagoUnidadesSectorFinanciero?: number;
    sobretasaBomberil?: number;
    idTipoJuegoPermitido?: number;
    impuestoJuegoPermitido?: number;
    sobretasaSeguridad?: number;
    estampillaSistematizacion?: number;
    totalImpuestoACargo?: number;
}

export interface AjusteDeclaracionE {
    valorExencionExoneracionImpuesto?: number;
    retencionesAFavor?: number;
    autoretencionesAFavor?: number;
    anticipoLiquidadoAnioAnterior?: number;
    anticipoAnioSiguiente?: number;
    idTipoSancion?: number;
    descripcionSancion?: string;
    valorSancion?: number;
    saldoFavorPeriodoAnterior?: number;
    saldoPagosRecibidos?: number;
    totalAjusteDeclaracion?: number;
}

export interface TotalDeclaracionE {
    totalSaldoACargo?: number;
    totalSaldoAFavor?: number;
    descuentoProntoPago?: number;
    interesMora?: number;
    valorAporteVoluntario?: number;
    totalDeclaracion?: number;
}

export interface DeclaranteE {
    idTipoDocumento?: number;
    numeroDocumento?: string;
    nombreCompleto?: string;
}

export interface ResponsableLegalE {
    idTipoRepresentante?: number;
    idTipoDocumento?: number;
    numeroDocumento?: string;
    primerNombre?: string;
    segundoNombre?: string;
    primerApellido?: string;
    segundoApellido?: string;
    celular?: string;
    correoElectronico?: string;
    nroTarjetaProfesional?: string;
}

export interface DeclaracionIcaE {
    idTipoDeclaracion?: number;
    // La asigna el backend.
    numeroRadicado?: number;
    contribuyente?: ContribuyenteE;
    periodoAnio?: number;
    idPeriodoAnual?: number;
    baseGravable?: BaseGravableE;
    actividades?: ActividadDeclaradaE[];
    generacionEnergiaKw?: number;
    impuestoLey56?: number;
    impuestoACargo?: ImpuestoACargoE;
    ajusteDeclaracion?: AjusteDeclaracionE;
    totalDeclaracion?: TotalDeclaracionE;
    descripcionAporteVoluntario?: string;
    declarante?: DeclaranteE;
    responsableLegal?: ResponsableLegalE;
}
