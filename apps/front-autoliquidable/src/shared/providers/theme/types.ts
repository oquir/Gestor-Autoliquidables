import type { ThemePalette } from '@shared/types/ThemePalette';

export type { ThemePalette };

export type Props = {
    children: React.ReactNode;
    initialColor?: string;
    lightenPct?: number;
    darkenPct?: number;
};

export interface ThemeContextProps {
    colors: ThemePalette;
    onchangecolor: (colorStr: string) => void;
}
