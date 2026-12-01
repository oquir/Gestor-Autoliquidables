export interface SolicitudResponsableLegalE {
    idSolicitud?: number | null;
    idTipoRepresentante: number;
    idTipoDocumento: number;
    numeroDocumento: string;
    primerNombre?: string | null;
    segundoNombre?: string | null;
    primerApellido?: string | null;
    segundoApellido?: string | null;
    nombreCompleto?: string | null;
    telefono?: string | null;
    correo?: string | null;
}
