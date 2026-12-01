import { CancelForm, InscriptionForm, ModificationForm } from '../components/views';

export const FORM_IDENTITIES = {
    inscripcion: 'Inscripción RIT',
    actualizacion: 'Actualización RIT',
    cancelacion: 'Cancelación RIT',
} as const;

export const FORM_MAP = {
    inscripcion: () => InscriptionForm,
    actualizacion: () => ModificationForm,
    cancelacion: () => CancelForm,
} as const;
