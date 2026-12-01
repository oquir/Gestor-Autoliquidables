import {
    AFFIX_CLASSES,
    AFFIX_INPUT_CLASSES,
    FRAME_BASE_CLASSES,
    FRAME_IDLE_CLASSES,
    FRAME_INVALID_CLASSES,
} from './AffixFrame.constants';
import type { AffixFrameProps } from './AffixFrame.types';

// Portado de PreviewAffixFrame. Prefijo y sufijo ($, X1000, kW) dentro de la caja, nunca en el valor.
const AffixFrame = ({ prefix, suffix, invalid, children }: AffixFrameProps) => (
    <div
        className={`${FRAME_BASE_CLASSES} ${invalid ? FRAME_INVALID_CLASSES : FRAME_IDLE_CLASSES}`}
    >
        {/* El lector los oye en la etiqueta del campo (SchemaField): aca se repetirian. */}
        {prefix && (
            <span aria-hidden="true" className={AFFIX_CLASSES}>
                {prefix}
            </span>
        )}
        {children(AFFIX_INPUT_CLASSES)}
        {suffix && (
            <span aria-hidden="true" className={AFFIX_CLASSES}>
                {suffix}
            </span>
        )}
    </div>
);

export default AffixFrame;
