import type { ModificationFormValues } from '@entities/rit-tramite';
import type { SolcitudComercioE } from './SolcitudComercioE';
import type { SolicitudResponsableLegalE } from './SolicitudResponsableLegalE';
import { toNull } from './utils';

function mapModificationToSolicitudRitE(
    form: ModificationFormValues,
    codigo: string | null
): FormData {
    const codigoMunicipio = codigo ?? '';
    const idTipoSolicitud = 2; // Tipo solicitud: modificación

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
    fd.append('IdActividadEconomica', String(form.actividadPrincipal ?? ''));

    // 🔹 Establecimientos
    if (form.tieneEstablecimiento === 'SI') {
        const est: SolcitudComercioE = {
            nombreEstablecimiento: toNull(form.nombreEstablecimiento),
            matriculaMercantil: toNull(form.matriculaMercantil),
            direccionEstablecimiento: toNull(form.direccionEstablecimiento),
        };

        fd.append(
            'EstablecimientosComercio[0].NombreEstablecimiento',
            est.nombreEstablecimiento ?? ''
        );
        fd.append('EstablecimientosComercio[0].MatriculaMercantil', est.matriculaMercantil ?? '');
        fd.append(
            'EstablecimientosComercio[0].DireccionEstablecimiento',
            est.direccionEstablecimiento ?? ''
        );
    }

    // 🔹 Responsables legales
    const responsables: SolicitudResponsableLegalE[] = [];

    // Representante legal
    responsables.push({
        idTipoRepresentante: 1,
        idTipoDocumento: Number(form.tipoDocumentoRl),
        numeroDocumento: form.numeroDocumentoRl,
        primerNombre: toNull(form.primerNombreRl),
        segundoNombre: toNull(form.segundoNombreRl),
        primerApellido: toNull(form.primerApellidoRl),
        segundoApellido: toNull(form.segundoApellidoRl),
        nombreCompleto:
            `${form.primerNombreRl ?? ''} ${form.segundoNombreRl ?? ''} ${form.primerApellidoRl ?? ''} ${form.segundoApellidoRl ?? ''}`.trim(),
        telefono: form.telefonoRl,
        correo: form.correoRl,
    });

    // Contador / revisor fiscal
    if (form.cuentaConContadorRevisor === 'SI') {
        responsables.push({
            idTipoRepresentante: 2,
            idTipoDocumento: Number(form.tipoDocumentoAcc),
            numeroDocumento: form.numeroDocumentoAcc,
            primerNombre: toNull(form.primerNombreAcc),
            segundoNombre: toNull(form.segundoNombreAcc),
            primerApellido: toNull(form.primerApellidoAcc),
            segundoApellido: toNull(form.segundoApellidoAcc),
            nombreCompleto:
                `${form.primerNombreAcc ?? ''} ${form.segundoNombreAcc ?? ''} ${form.primerApellidoAcc ?? ''} ${form.segundoApellidoAcc ?? ''}`.trim(),
            telefono: form.telefonoAcc,
            correo: form.correoAcc,
        });
    }

    responsables.forEach((r, i) => {
        fd.append(`ResponsablesLegales[${i}].IdTipoRepresentante`, String(r.idTipoRepresentante));
        fd.append(`ResponsablesLegales[${i}].IdTipoDocumento`, String(r.idTipoDocumento));
        fd.append(`ResponsablesLegales[${i}].NumeroDocumento`, r.numeroDocumento ?? '');
        fd.append(`ResponsablesLegales[${i}].PrimerNombre`, r.primerNombre ?? '');
        fd.append(`ResponsablesLegales[${i}].SegundoNombre`, r.segundoNombre ?? '');
        fd.append(`ResponsablesLegales[${i}].PrimerApellido`, r.primerApellido ?? '');
        fd.append(`ResponsablesLegales[${i}].SegundoApellido`, r.segundoApellido ?? '');
        fd.append(`ResponsablesLegales[${i}].NombreCompleto`, r.nombreCompleto ?? '');
        fd.append(`ResponsablesLegales[${i}].Telefono`, r.telefono ?? '');
        fd.append(`ResponsablesLegales[${i}].Correo`, r.correo ?? '');
    });

    // 🔹 Archivos adjuntos
    const fileFields = [
        { key: 'fileRut', tipo: 1 },
        { key: 'fileCamara', tipo: 2 },
        { key: 'fileDocIdentidadRL', tipo: 3 },
        { key: 'fileDocIdentidadAcc', tipo: 4 },
        { key: 'fileTarjetaProfAcc', tipo: 5 },
        { key: 'filecertAntecedentesAcc', tipo: 6 },
        { key: 'fileCartaAcepAcc', tipo: 7 },
    ];

    let fileIndex = 0;
    for (const { key, tipo } of fileFields) {
        const fileObj = form[key as keyof typeof form];
        const first = fileObj?.[0];
        if (first && first instanceof File) {
            fd.append(`ArchivosAdjuntos[${fileIndex}].IdTipoDocumentoAdjunto`, String(tipo));
            fd.append(`ArchivosAdjuntos[${fileIndex}].Archivo`, first);
            fileIndex++;
        }
    }

    return fd;
}

export default mapModificationToSolicitudRitE;
