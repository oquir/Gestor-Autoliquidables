export const cancelSteps = [
    {
        id: 0,
        title: 'Inicio',
        subtitle: '',
        fields: ['infoDepartamento', 'infoMunicipio'] as const,
    },
    {
        id: 1,
        title: 'Datos',
        subtitle: 'Contribuyente',
        fields: [
            'tipoDocumento',
            'numeroDocumento',
            'primerNombre',
            'segundoNombre',
            'primerApellido',
            'segundoApellido',
            'correo',
            'telefono',
            'departamento',
            'municipio',
            'direccion',
            'razonSocial',
            'dv',
            'fileSolicitud',
            'fileCamaraComer',
            'fileRut',
            'fileDeclaracionesAnios',
        ] as const,
    },
    { id: 2, title: 'Finalizar', subtitle: '', fields: [] as const },
] as const;

export type CancelStepFieldNames = (typeof cancelSteps)[number]['fields'][number];
