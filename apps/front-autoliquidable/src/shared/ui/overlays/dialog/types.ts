import type { JSX } from 'react';
import type { ThemePalette } from '@shared/types/ThemePalette';

export type DialogProps = {
    open: boolean;
    title?: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    showCancelButton?: boolean;
    showConfirmButton?: boolean;
    onConfirm?: () => void;
    onCancel?: () => void;
    icon?: JSX.Element;
    className?: string;
    colors: ThemePalette;
};
