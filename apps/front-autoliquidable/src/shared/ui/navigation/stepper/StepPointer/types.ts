import type { ThemePalette } from '@shared/types/ThemePalette';

type StepLabel = {
    primary: string;
    secondary?: string;
};

export type StepPointerProps = {
    num: string;
    isActive?: boolean;
    isDone?: boolean;
    lbl: StepLabel;
    totalSteps: number;
    isMobile?: boolean;
    colors: ThemePalette;
    showNumbers?: boolean;
};
