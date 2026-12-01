import type { SolcitudComercioE } from './SolcitudComercioE';
import type { SolicitudArchivosAdjuntosE } from './SolicitudArchivosAdjuntosE';
import type { SolicitudResponsableLegalE } from './SolicitudResponsableLegalE';

export interface SolicitudRitE {
    codigoMunicipio: string;
    idTipoSolicitud: number;
    idTipoDocumento: number;
    numeroDocumento: string;
    primerNombre?: string | null;
    segundoNombre?: string | null;
    primerApellido?: string | null;
    segundoApellido?: string | null;
    nombreCompleto?: string | null;
    idCiudad?: number | null;
    direccion?: string | null;
    correo?: string | null;
    telefono?: string | null;
    idActividadEconomica?: number | null;
    establecimientosComercio?: SolcitudComercioE[] | null;
    responsablesLegales?: SolicitudResponsableLegalE[] | null;
    archivosAdjuntos?: SolicitudArchivosAdjuntosE[] | null;
}
