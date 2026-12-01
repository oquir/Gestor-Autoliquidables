import type { StepPointerProps } from './types';

const StepPointer = ({
    num,
    isActive = false,
    isDone = false,
    lbl,
    colors,
    showNumbers = true,
}: StepPointerProps) => {
    const stepStatus = isDone ? 'completado' : isActive ? 'actual' : 'pendiente';

    return (
        <li
            className="relative z-[2] grid min-h-[100px] grid-cols-[1fr_auto]"
            style={
                {
                    '--step-base': colors.base,
                } as React.CSSProperties
            }
            aria-label={`Paso ${num}: ${lbl.primary}${lbl.secondary ? ` - ${lbl.secondary}` : ''}`}
            aria-current={isActive ? 'step' : undefined}
        >
            {/* Columna 1: número + punto + labels */}
            <div className="relative flex w-8 min-w-14 flex-col items-center">
                {/* Número del paso */}
                {showNumbers && (
                    <div
                        className="fontInter text-xl leading-none font-bold text-slate-700 sm:text-lg sm:font-normal"
                        aria-hidden="true"
                    >
                        {num}
                    </div>
                )}

                {/* Punto indicador */}
                <div className="relative z-[1] flex w-full justify-center bg-white sm:w-2/3">
                    <div
                        className={[
                            'mt-1 flex h-12 min-h-12 w-12 min-w-12 items-center justify-center rounded-full border-2 transition-all duration-300 sm:h-6 sm:min-h-6 sm:w-6 sm:min-w-6',
                            isActive || isDone
                                ? 'border-[var(--step-base)] bg-[var(--step-base)] text-white'
                                : 'border-slate-300 bg-white text-slate-400',
                        ].join(' ')}
                        role="img"
                        aria-label={stepStatus}
                    >
                        {/* Checkmark */}
                        <svg
                            viewBox="0 0 20 20"
                            className={[
                                'h-13 w-13 sm:h-8 sm:w-8 md:h-8 md:w-8 lg:h-8 lg:w-8',
                                isActive || isDone
                                    ? 'opacity-100 transition-opacity duration-300'
                                    : 'opacity-0',
                            ].join(' ')}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            aria-hidden="true"
                        >
                            <path d="M5 10l3 3 7-7" />
                        </svg>
                    </div>
                </div>

                {/* Labels */}
                <div className="mt-2 text-center leading-tight">
                    <div className="text-[11px] font-bold text-slate-700 sm:text-[11px]">
                        {lbl.primary}
                    </div>
                    {lbl.secondary && (
                        <div className="-mt-0.5 text-[11px] text-slate-900">{lbl.secondary}</div>
                    )}
                </div>
            </div>
        </li>
    );
};

export default StepPointer;
