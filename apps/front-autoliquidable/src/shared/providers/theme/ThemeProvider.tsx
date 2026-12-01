import { useCallback, useEffect, useMemo, useState } from 'react';
import ThemeContext from './ThemeContext';
import type { ThemePalette, Props } from './types';

// ====== helpers internos (no exportar) ======
// const DEFAULT_BASE = '#3d6bb1';
// const DEFAULT_BASE = "#10b981";
// const DEFAULT_BASE = "#ef4444";
// const DEFAULT_BASE = "#e2da10";
// const DEFAULT_BASE = "#9010e2";
const DEFAULT_BASE = '#838383';

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

const rgbToHex = (r: number, g: number, b: number) => {
    const h = (v: number) =>
        Math.max(0, Math.min(255, Math.round(v)))
            .toString(16)
            .padStart(2, '0');

    return `#${h(r)}${h(g)}${h(b)}`;
};

const hexToRgb = (hex: string) => {
    const s = hex.replace('#', '').trim();
    const full =
        s.length === 3
            ? s
                  .split('')
                  .map((c) => c + c)
                  .join('')
            : s;

    if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
    const num = parseInt(full, 16);

    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
};

// Acepta SOLO: #RGB / #RRGGBB / rgb( r , g , b )
function normalizeRgbOrHex(colorStr: string): string | null {
    if (!colorStr) return null;
    const s = colorStr.trim();

    // Hex #RGB
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(s)) {
        const rgb = hexToRgb(s);
        return rgb ? rgbToHex(rgb.r, rgb.g, rgb.b) : null;
    }

    // rgb( r , g , b )
    const m = s.match(/^rgb\(\s*([\d]{1,3})\s*,\s*([\d]{1,3})\s*,\s*([\d]{1,3})\s*\)$/i);
    if (m) {
        const r = Number(m[1]),
            g = Number(m[2]),
            b = Number(m[3]);
        if ([r, g, b].every((v) => v >= 0 && v <= 255)) return rgbToHex(r, g, b);
    }

    return null;
}

function mixHex(baseHex: string, mixWithHex: string, weight: number) {
    const w = clamp01(weight);
    const b = hexToRgb(baseHex)!;
    const m = hexToRgb(mixWithHex)!;
    const r = b.r * (1 - w) + m.r * w;
    const g = b.g * (1 - w) + m.g * w;
    const bl = b.b * (1 - w) + m.b * w;
    return rgbToHex(r, g, bl);
}

function buildPalette(baseHex: string, lightenPct = 0.25, darkenPct = 0.2): ThemePalette {
    return {
        base: baseHex,
        light: mixHex(baseHex, '#ffffff', lightenPct),
        dark: mixHex(baseHex, '#000000', darkenPct),
    };
}

const ThemeProvider = ({
    children,
    initialColor = DEFAULT_BASE,
    lightenPct = 0.25,
    darkenPct = 0.2,
}: Props) => {
    const initialHex = useMemo(
        () => normalizeRgbOrHex(initialColor) ?? DEFAULT_BASE,
        [initialColor]
    );
    const [colors, setColors] = useState<ThemePalette>(() =>
        buildPalette(initialHex, lightenPct, darkenPct)
    );

    // Si el padre cambia initialColor: solo actualiza si el formato es válido (hex/rgb).
    useEffect(() => {
        const hex = normalizeRgbOrHex(initialColor);
        if (hex) setColors(buildPalette(hex, lightenPct, darkenPct));
    }, [initialColor, lightenPct, darkenPct]);

    const onchangecolor = useCallback(
        (colorStr: string) => {
            const hex = normalizeRgbOrHex(colorStr);
            if (hex) setColors(buildPalette(hex, lightenPct, darkenPct));
        },
        [darkenPct, lightenPct]
    );

    return (
        <ThemeContext.Provider value={{ colors, onchangecolor }}>
            {' '}
            {children}{' '}
        </ThemeContext.Provider>
    );
};

export default ThemeProvider;
