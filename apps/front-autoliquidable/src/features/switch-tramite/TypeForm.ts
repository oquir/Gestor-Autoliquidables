import { ActualizacionIcon, CancelacionIcon, InscripcionIcon } from '@shared/icons';

export const TypeForm = [
    {
        value: 'inscripcion',
        label: 'Inscripción RIT',
        active: true,
        icon: InscripcionIcon,
    },
    {
        value: 'actualizacion',
        label: 'Actualización RIT',
        active: false,
        icon: ActualizacionIcon,
    },
    {
        value: 'cancelacion',
        label: 'Cancelación RIT',
        active: false,
        icon: CancelacionIcon,
    },
] as const;
