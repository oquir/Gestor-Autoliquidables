import type { CancelFormValues } from '@entities/rit-tramite';
import { toNull } from './utils';

function mapCancelToSolicitudRitE(form: CancelFormValues, codigo: string | null): FormData {
    const codigoMunicipio = codigo ?? '';
    const idTipoSolicitud = 3; // 3 = Solicitud de Cancelación

    const fd = new FormData();

    // 🔹 Campos básicos
    fd.append('CodigoMunicipio', codigoMunicipio);
    fd.append('IdTipoSolicitud', String(idTipoSolicitud));
    fd.append('IdTipoDocumento', String(form.tipoDocumento ?? ''));
    fd.append('NumeroDocumento', form.numeroDocumento ?? '');
    fd.append('PrimerNombre', toNull(form.primerNombre) ?? '');
    fd.append('SegundoNombre', toNull(form.segundoNombre) ?? '');
    fd.append('PrimerApellido', toNull(form.primerApellido) ?? '');
    fd.append('SegundoApellido', toNull(form.segundoApellido) ?? '');
    fd.append(
        'NombreCompleto',
        `${form.primerNombre ?? ''} ${form.segundoNombre ?? ''} ${form.primerApellido ?? ''} ${form.segundoApellido ?? ''}`.trim()
    );
    fd.append('IdCiudad', String(form.municipio ?? ''));
    fd.append('Direccion', form.direccion ?? '');
    fd.append('Correo', form.correo ?? '');
    fd.append('Telefono', form.telefono ?? '');

    // Campos que no aplican en cancelación
    fd.append('IdActividadEconomica', '');
    fd.append('EstablecimientosComercio', '');
    fd.append('ResponsablesLegales', '');

    // 🔹 Archivos adjuntos
    const FILE_FIELDS = Object.keys(form)
        .filter((key) => key.startsWith('file'))
        .sort() as Array<keyof CancelFormValues>;

    FILE_FIELDS.forEach((fieldName, index) => {
        const fl = form[fieldName];
        const file = fl?.[0] ?? null;

        if (file instanceof File) {
            fd.append(`ArchivosAdjuntos[${index}].IdTipoDocumentoAdjunto`, String(index + 1));
            fd.append(`ArchivosAdjuntos[${index}].Archivo`, file);
        }
    });

    return fd;
}

export default mapCancelToSolicitudRitE;
