import { type CSSProperties, useEffect, useId, useState } from 'react';
import { InfoIcon } from '@shared/icons';
import type { ExportedTooltip } from '@shared/types';
import RichTextView from '../RichTextView';
import {
    TOOLTIP_ANCHOR_CLASSES,
    TOOLTIP_SURFACE_CLASSES,
    TRIGGER_CLASSES,
} from './FieldTooltip.constants';

interface FieldTooltipProps {
    tooltip: ExportedTooltip;
    label: string;
}

// Portado de PreviewTooltip: la ayuda de un campo (field.tooltip). Se abre al pasar el mouse o al
// tocar el boton. El contenido esta siempre en el DOM y describe al boton (aria-describedby), asi el
// lector lo dice al llegar sin abrirlo. Escape la cierra aunque se haya abierto con el mouse (WCAG
// 1.4.13).
const FieldTooltip = ({ tooltip, label }: FieldTooltipProps) => {
    const [pinned, setPinned] = useState<boolean>(false);
    const [hovered, setHovered] = useState<boolean>(false);
    const contentId: string = useId();
    const isOpen: boolean = pinned || hovered;

    useEffect(() => {
        if (!isOpen) return;

        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.key !== 'Escape') return;
            setPinned(false);
            setHovered(false);
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen]);

    return (
        // biome-ignore lint/a11y/noStaticElementInteractions: el hover es un atajo del mouse; con teclado y tactil la abre el boton
        <span
            className="relative inline-flex"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <button
                type="button"
                aria-label={`Ayuda sobre ${label}`}
                aria-expanded={pinned}
                aria-describedby={contentId}
                onClick={() => setPinned((open) => !open)}
                onBlur={() => setPinned(false)}
                className={TRIGGER_CLASSES}
            >
                {/* text-current: InfoIcon trae color="#000" fijo y sin esto ignoraria el gris del boton. */}
                <InfoIcon className="h-3.5 w-3.5 text-current" />
            </button>

            <span
                id={contentId}
                className={`absolute z-30 ${isOpen ? 'block' : 'hidden'} ${
                    TOOLTIP_ANCHOR_CLASSES[tooltip.position]
                } ${TOOLTIP_SURFACE_CLASSES}`}
                style={tooltip.styles as CSSProperties}
            >
                <RichTextView content={tooltip.content} className="text-[11px] text-white" />
            </span>
        </span>
    );
};

export default FieldTooltip;
