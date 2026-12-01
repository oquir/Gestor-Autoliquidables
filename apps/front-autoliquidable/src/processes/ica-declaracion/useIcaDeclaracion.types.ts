import type { FormEventHandler } from 'react';
import type { SchemaFormApi } from '@widgets/schema-form';
import type { WizardStepLabel } from '@widgets/wizard-shell';
import type { RuntimeIssue } from '@shared/types';

export type SchemaStatus = 'idle' | 'loading' | 'success' | 'error';

export interface IcaDeclaracionApi {
    // Lo que el renderer necesita para dibujar.
    schema: SchemaFormApi;

    // La carga del JSON del formulario.
    status: SchemaStatus;
    error: string | null;
    // Lo que esta mal en el formulario en si (schema, script, ciclo), no en lo que llena el contribuyente; no se le muestran.
    issues: RuntimeIssue[];

    // El modal introductorio: se responde antes del formulario.
    introOpen: boolean;
    introStep: number;
    nextIntro: () => void;
    backIntro: () => void;

    // El wizard.
    step: number;
    labels: WizardStepLabel[];
    isLastStep: boolean;
    isLoading: boolean;
    next: () => void;
    back: () => void;
    onSubmit: FormEventHandler<HTMLFormElement>;
}
