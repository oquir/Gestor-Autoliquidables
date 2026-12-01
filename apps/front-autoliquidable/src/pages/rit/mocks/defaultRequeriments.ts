import type { Requirement } from '../components/forms/formNotices/Requirements/types';

export const defaultRequirements: Requirement[] = [
    {
        id: 'doc-identidad',
        text: 'Cédula (CC), CE o Pasaporte.',
    },
    {
        id: 'cert-residencia',
        text: 'Expedido por la autoridad competente (≤ 30 días).',
    },
    {
        id: 'correo',
        text: 'Para envío de confirmaciones y notificaciones.',
        example: 'ej: tu.correo@dominio.com',
    },
    {
        id: 'formato-inscripcion',
        linkHref: '#',
        text: 'Expedido por la autoridad competente (≤ 30 días).',
        linkText: 'Descargar formato',
    },
    {
        id: 'aceptacion',
        text: 'Expedido por la autoridad competente (≤ 30 días).',
    },
];
