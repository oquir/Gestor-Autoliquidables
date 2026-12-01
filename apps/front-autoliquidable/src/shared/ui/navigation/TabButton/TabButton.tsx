import { forwardRef } from 'react';
import type { TabButtonProps } from './types';

const TabButton = forwardRef<HTMLButtonElement, TabButtonProps>(
    ({ id, label, isActive, hasError, controls, onClick, bgColor }, ref) => {
        const base =
            'px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';
        const state = isActive
            ? 'text-white shadow'
            : 'bg-gray-100 text-slate-700 hover:bg-gray-200';
        const errorRing = hasError
            ? 'ring-1 ring-red-500 focus:border-rose-600 focus:ring-4 focus:ring-rose-100'
            : '';

        return (
            <button
                ref={ref}
                id={id}
                role="tab"
                type="button"
                aria-selected={isActive}
                aria-controls={controls}
                aria-invalid={hasError || undefined}
                onClick={onClick}
                className={[base, state, errorRing].join(' ')}
                style={isActive ? { backgroundColor: bgColor } : undefined}
                title={hasError ? 'Revisa esta sección: hay errores' : undefined}
            >
                <span className="flex items-center gap-2">
                    {label}
                    {hasError && (
                        <span
                            className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white"
                            aria-hidden="true"
                        >
                            !
                        </span>
                    )}
                </span>
            </button>
        );
    }
);

TabButton.displayName = 'TabButton';

export default TabButton;
