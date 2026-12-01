import type { ReactNode } from 'react';

export interface AffixFrameProps {
    prefix?: string;
    suffix?: string;
    invalid: boolean;
    // Recibe las clases del input sin borde ni fondo.
    children: (inputClassName: string) => ReactNode;
}
