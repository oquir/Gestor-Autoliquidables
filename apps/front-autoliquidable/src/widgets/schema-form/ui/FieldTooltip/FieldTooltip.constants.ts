import type { TooltipPosition } from '@shared/types';

// El ::before invisible lleva el area que se toca a 24 px (WCAG 2.5.8) sin mover la etiqueta.
export const TRIGGER_CLASSES: string =
    "relative flex items-center text-slate-400 before:absolute before:-inset-1.5 before:content-[''] hover:cursor-pointer hover:text-slate-700";

export const TOOLTIP_ANCHOR_CLASSES: Record<TooltipPosition, string> = {
    top: 'bottom-full left-1/2 mb-1.5 -translate-x-1/2',
    bottom: 'top-full left-1/2 mt-1.5 -translate-x-1/2',
    left: 'right-full top-1/2 mr-1.5 -translate-y-1/2',
    right: 'left-full top-1/2 ml-1.5 -translate-y-1/2',
};

export const TOOLTIP_SURFACE_CLASSES: string =
    'w-max max-w-56 rounded-md bg-slate-800 px-2 py-1.5 shadow-lg';
