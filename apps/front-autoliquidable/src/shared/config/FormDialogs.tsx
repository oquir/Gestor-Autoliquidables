import { ErrorIcon } from '@shared/icons';

export const BASE_DIALOG_CONFIG = {
    open: true,
    icon: <ErrorIcon className="h-16 w-16 text-red-500" />,
    showCancelButton: false,
    className: 'fixed inset-0 z-50 flex items-center justify-center bg-[#0008]',
} as const;

export const ERROR_DIALOGS = {
    default: {
        title: 'Ocurrió un inconveniente',
        description:
            'Ocurrió un inconveniente al procesar la solicitud. Por favor, inténtelo nuevamente más tarde o comuníquese con el soporte técnico.',
        confirmText: 'Volver al inicio',
        showConfirmButton: true,
    },
    invalid: {
        title: 'Acceso inválido',
        description: 'Método de acceso erróneo. Por favor, acceda desde los canales oficiales.',
        confirmText: '',
        showConfirmButton: false,
    },
} as const;

export const ERROR_TYPES = {
    NO_CODE: 'No se recibió el código del municipio (?c=)',
    NOT_REGISTERED: 'Municipio no registrado actualmente.',
    UNEXPECTED_ERROR: '',
} as const;

export const ERROR_DIALOG_BASE = {
    open: true,
    icon: <ErrorIcon className="h-16 w-16 text-red-500" />,
    title: '',
    confirmText: '',
    className: 'fixed inset-0 z-901 flex items-center justify-center bg-[#0008]',
    showConfirmButton: false,
    onConfirm: () => {},
} as const;

export const ERROR_CONTENT = {
    NO_CODE: {
        title: 'Acceso inválido',
        description: 'Método de acceso erróneo. Por favor, acceda desde los canales oficiales.',
    },
    NOT_REGISTERED: {
        title: 'Municipio no disponible',
        description:
            'El municipio no se encuentra registrado actualmente en el sistema. Por favor comuníquese con la administración municipal para obtener asistencia.',
    },
    UNEXPECTED_ERROR: {
        title: 'Error inesperado',
        description:
            'Se ha producido un error inesperado al consultar la información del municipio. Por favor recargue la página o inténtelo nuevamente más tarde. Si el problema persiste, comuníquese con la administración municipal.',
    },
} as const;
