import type { ModificationStepFieldNames } from './ModificationForm.config';

export type ModificationFormValues = {
    [K in ModificationStepFieldNames]: K extends `file${string}` ? FileList | null : string;
};
