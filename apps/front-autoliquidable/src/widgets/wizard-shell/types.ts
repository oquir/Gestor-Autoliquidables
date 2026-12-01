import type { FormEventHandler, ReactNode } from 'react';
import type { ThemePalette } from '@shared/types/ThemePalette';

export type WizardStepLabel = {
    primary: string;
    secondary?: string;
};

export type WizardShellProps = {
    identity: string;
    step: number;
    labels: WizardStepLabel[];
    colors: ThemePalette;
    isLastStep: boolean;
    isLoading?: boolean;
    onBack: () => void;
    onNext: () => void;
    onSubmit: FormEventHandler<HTMLFormElement>;
    children: ReactNode;
};
