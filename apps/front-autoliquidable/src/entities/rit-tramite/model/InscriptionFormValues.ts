import type { InscriptionStepFieldNames } from './InscriptionForm.config';

export type InscriptionFormValues = {
    [K in InscriptionStepFieldNames]: K extends `file${string}` ? FileList | null : string;
};
