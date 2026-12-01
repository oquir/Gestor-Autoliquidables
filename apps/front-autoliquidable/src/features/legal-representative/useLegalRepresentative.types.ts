import type { Path } from 'react-hook-form';
import { inscriptionSteps } from '@entities/rit-tramite';
import type { InscriptionFormValues } from '@entities/rit-tramite';

export type TabKey = 'rl' | 'acc';
const ALL_FIELDS = inscriptionSteps.flatMap((step) => step.fields);

// Todos los campos que terminan en Rl
export const RL_FIELDS = ALL_FIELDS.filter((k) => k.endsWith('Rl')) as Array<
    Path<InscriptionFormValues>
>;

// Todos lo campos de archivos de Rl
export const FILES_RL = ALL_FIELDS.filter((k) => k.startsWith('file') && k.endsWith('Rl')) as Array<
    Path<InscriptionFormValues>
>;

// Todos los que terminan en Acc
export const ACC_FIELDS = ALL_FIELDS.filter((k) => k.endsWith('Acc')) as Array<
    Path<InscriptionFormValues>
>;

// Todos los campos de archivo de Acc
export const FILES_ACC = ALL_FIELDS.filter(
    (k) => k.startsWith('file') && k.endsWith('Acc')
) as Array<Path<InscriptionFormValues>>;

// Todos los campos de Archivo
export const FILE_FIELDS = ALL_FIELDS.filter((k) => k.startsWith('file')) as Array<
    Path<InscriptionFormValues>
>;
