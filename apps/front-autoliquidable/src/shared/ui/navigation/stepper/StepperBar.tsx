import { useMemo } from 'react';
import { useIsMobile } from '@shared/lib/useIsMobile/useIsMobile';
import StepPointer from './StepPointer/StepPointer';
import type { ThemePalette } from '@shared/types/ThemePalette';

const StepperBar = ({
    current,
    labels,
    colors,
    showNumberStep,
}: {
    current: number;
    labels: { primary: string; secondary?: string }[];
    colors: ThemePalette;
    showNumberStep?: boolean;
}) => {
    const isMobile = useIsMobile({ breakpoint: 640 });

    // Validar y normalizar current
    const safeCurrent = useMemo(() => {
        return Math.max(0, Math.min(current, labels.length - 1));
    }, [current, labels.length]);

    /** PASOS VISIBLES (mobile = carrusel de 3, desktop = todos) */
    const visibleSteps = useMemo(() => {
        const total = labels.length;
        if (!isMobile || total <= 3) {
            return labels.map((lbl, idx) => ({
                ...lbl,
                originalIndex: idx,
            }));
        }

        let start = 0;
        if (safeCurrent === 0) {
            start = 0;
        } else if (safeCurrent >= total - 2) {
            start = total - 3;
        } else {
            start = safeCurrent - 1;
        }

        return labels.slice(start, start + 3).map((lbl, idx) => ({
            ...lbl,
            originalIndex: start + idx,
        }));
    }, [isMobile, labels, safeCurrent]);

    /** PROGRESO DE LA BARRA (0% → 100%) */
    const progress = useMemo(() => {
        if (labels.length <= 1) return '0%';
        return `${(safeCurrent / (labels.length - 1)) * 100}%`;
    }, [safeCurrent, labels.length]);

    const mobileProgress = useMemo(() => {
        if (!isMobile) return undefined;
        if (visibleSteps.length <= 1) return '0%';

        const idxVisible = visibleSteps.findIndex((s) => s.originalIndex === safeCurrent);

        // Si el paso actual no está visible, calcular basado en posición relativa
        if (idxVisible === -1) {
            const firstVisibleIndex = visibleSteps[0].originalIndex;
            const lastVisibleIndex = visibleSteps[visibleSteps.length - 1].originalIndex;

            if (safeCurrent < firstVisibleIndex) return '0%';
            if (safeCurrent > lastVisibleIndex) return '100%';
            return '0%';
        }

        return `${(idxVisible / (visibleSteps.length - 1)) * 100}%`;
    }, [isMobile, visibleSteps, safeCurrent]);

    return (
        <nav
            className="relative mx-auto flex w-full items-center justify-center overflow-hidden"
            aria-label="Progreso del formulario"
            role="progressbar"
            aria-valuenow={safeCurrent + 1}
            aria-valuemin={1}
            aria-valuemax={labels.length}
            aria-valuetext={`Paso ${safeCurrent + 1} de ${labels.length}: ${labels[safeCurrent]?.primary || ''}`}
            style={
                {
                    '--step-base': colors.base,
                    '--step-light': colors.light,
                } as React.CSSProperties
            }
        >
            <ol className="relative flex items-center justify-center gap-12 sm:gap-13.5">
                {visibleSteps.map((step) => {
                    const { originalIndex } = step;
                    return (
                        <StepPointer
                            key={originalIndex}
                            num={String(originalIndex + 1).padStart(2, '0')}
                            isActive={originalIndex === safeCurrent}
                            isDone={originalIndex < safeCurrent}
                            isMobile={isMobile}
                            totalSteps={labels.length}
                            colors={colors}
                            showNumbers={showNumberStep}
                            lbl={step}
                        />
                    );
                })}

                {/* Barra de progreso */}
                <span
                    className="absolute top-[45.5%] w-full px-3.5 sm:top-[32.5%]"
                    aria-hidden="true"
                >
                    {/* Línea de fondo gris */}
                    <div className="relative h-[3px] w-full bg-slate-300 sm:h-[2px]">
                        {/* Barra de progreso activa */}
                        <div
                            className="absolute top-0 left-0 h-full bg-[var(--step-light)] transition-all duration-300 ease-in-out"
                            style={{
                                width: isMobile ? mobileProgress : progress,
                            }}
                        />
                    </div>
                </span>
            </ol>
        </nav>
    );
};

export default StepperBar;
