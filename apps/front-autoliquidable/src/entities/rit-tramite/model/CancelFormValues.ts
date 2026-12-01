import type { CancelStepFieldNames } from './CancelForm.config';

export type CancelFormValues = {
    [K in CancelStepFieldNames]: K extends `file${string}` ? FileList | null : string;
};
